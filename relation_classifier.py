"""
Relation Classification Model using BERT
Model: google/bert_uncased_L-4_H-256_A-4
"""

import torch
import torch.nn as nn
from transformers import BertModel, BertTokenizer
import pandas as pd
import numpy as np
from torch.utils.data import Dataset, DataLoader
from sklearn.model_selection import train_test_split
from sklearn.metrics import f1_score, classification_report
from tqdm import tqdm
import re


# Define all 18 relation labels
LABELS = [
    'Cause-Effect(e1,e2)',
    'Cause-Effect(e2,e1)',
    'Component-Whole(e1,e2)',
    'Component-Whole(e2,e1)',
    'Content-Container(e1,e2)',
    'Content-Container(e2,e1)',
    'Entity-Destination(e1,e2)',
    'Entity-Origin(e1,e2)',
    'Entity-Origin(e2,e1)',
    'Instrument-Agency(e1,e2)',
    'Instrument-Agency(e2,e1)',
    'Member-Collection(e1,e2)',
    'Member-Collection(e2,e1)',
    'Message-Topic(e1,e2)',
    'Message-Topic(e2,e1)',
    'Other',
    'Product-Producer(e1,e2)',
    'Product-Producer(e2,e1)'
]

label2id = {label: idx for idx, label in enumerate(LABELS)}
id2label = {idx: label for idx, label in enumerate(LABELS)}


class RelationDataset(Dataset):
    """Dataset for relation classification"""
    
    def __init__(self, dataframe, tokenizer, max_length=128, is_test=False):
        self.data = dataframe
        self.tokenizer = tokenizer
        self.max_length = max_length
        self.is_test = is_test
        
    def __len__(self):
        return len(self.data)
    
    def __getitem__(self, idx):
        row = self.data.iloc[idx]
        sentence = row['sentence']
        
        # Mark entity positions with special tokens
        # Replace entity tags with [E1], [/E1], [E2], [/E2]
        sentence = sentence.replace('<e1>', '[E1]')
        sentence = sentence.replace('</e1>', '[/E1]')
        sentence = sentence.replace('<e2>', '[E2]')
        sentence = sentence.replace('</e2>', '[/E2]')
        
        # Tokenize
        encoding = self.tokenizer(
            sentence,
            max_length=self.max_length,
            padding='max_length',
            truncation=True,
            return_tensors='pt'
        )
        
        item = {
            'input_ids': encoding['input_ids'].flatten(),
            'attention_mask': encoding['attention_mask'].flatten(),
        }
        
        if not self.is_test:
            label = row['label']
            item['labels'] = torch.tensor(label2id[label], dtype=torch.long)
        
        return item


class RelationClassifier(nn.Module):
    """BERT-based Relation Classification Model"""
    
    def __init__(self, model_name, num_labels=18, dropout=0.3):
        super(RelationClassifier, self).__init__()
        self.bert = BertModel.from_pretrained(model_name)
        self.dropout = nn.Dropout(dropout)
        self.classifier = nn.Linear(self.bert.config.hidden_size, num_labels)
        
    def forward(self, input_ids, attention_mask):
        outputs = self.bert(
            input_ids=input_ids,
            attention_mask=attention_mask
        )
        
        # Use [CLS] token representation
        pooled_output = outputs.pooler_output
        pooled_output = self.dropout(pooled_output)
        logits = self.classifier(pooled_output)
        
        return logits


def train_epoch(model, dataloader, optimizer, criterion, device):
    """Train for one epoch"""
    model.train()
    total_loss = 0
    predictions = []
    true_labels = []
    
    progress_bar = tqdm(dataloader, desc='Training')
    for batch in progress_bar:
        input_ids = batch['input_ids'].to(device)
        attention_mask = batch['attention_mask'].to(device)
        labels = batch['labels'].to(device)
        
        optimizer.zero_grad()
        
        logits = model(input_ids, attention_mask)
        loss = criterion(logits, labels)
        
        loss.backward()
        optimizer.step()
        
        total_loss += loss.item()
        
        preds = torch.argmax(logits, dim=1).cpu().numpy()
        predictions.extend(preds)
        true_labels.extend(labels.cpu().numpy())
        
        progress_bar.set_postfix({'loss': loss.item()})
    
    avg_loss = total_loss / len(dataloader)
    f1 = f1_score(true_labels, predictions, average='macro')
    
    return avg_loss, f1


def evaluate(model, dataloader, criterion, device):
    """Evaluate the model"""
    model.eval()
    total_loss = 0
    predictions = []
    true_labels = []
    
    with torch.no_grad():
        for batch in tqdm(dataloader, desc='Evaluating'):
            input_ids = batch['input_ids'].to(device)
            attention_mask = batch['attention_mask'].to(device)
            labels = batch['labels'].to(device)
            
            logits = model(input_ids, attention_mask)
            loss = criterion(logits, labels)
            
            total_loss += loss.item()
            
            preds = torch.argmax(logits, dim=1).cpu().numpy()
            predictions.extend(preds)
            true_labels.extend(labels.cpu().numpy())
    
    avg_loss = total_loss / len(dataloader)
    f1 = f1_score(true_labels, predictions, average='macro')
    
    return avg_loss, f1, predictions, true_labels


def predict(model, dataloader, device):
    """Make predictions"""
    model.eval()
    predictions = []
    
    with torch.no_grad():
        for batch in tqdm(dataloader, desc='Predicting'):
            input_ids = batch['input_ids'].to(device)
            attention_mask = batch['attention_mask'].to(device)
            
            logits = model(input_ids, attention_mask)
            preds = torch.argmax(logits, dim=1).cpu().numpy()
            predictions.extend(preds)
    
    return predictions


def main():
    # Hyperparameters
    MODEL_NAME = 'google/bert_uncased_L-4_H-256_A-4'
    MAX_LENGTH = 128
    BATCH_SIZE = 16
    EPOCHS = 10
    LEARNING_RATE = 2e-5
    DROPOUT = 0.3
    VAL_SPLIT = 0.15
    
    # Set device
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print(f"Using device: {device}")
    
    # Load tokenizer
    print("Loading tokenizer...")
    tokenizer = BertTokenizer.from_pretrained(MODEL_NAME)
    
    # Add special tokens for entities
    special_tokens = {'additional_special_tokens': ['[E1]', '[/E1]', '[E2]', '[/E2]']}
    tokenizer.add_special_tokens(special_tokens)
    
    # Load training data
    print("Loading training data...")
    train_df = pd.read_csv('nlp_train/train/train.csv')
    
    # Split into train and validation
    train_data, val_data = train_test_split(
        train_df, 
        test_size=VAL_SPLIT, 
        random_state=42, 
        stratify=train_df['label']
    )
    
    print(f"Training samples: {len(train_data)}")
    print(f"Validation samples: {len(val_data)}")
    
    # Create datasets
    train_dataset = RelationDataset(train_data.reset_index(drop=True), tokenizer, MAX_LENGTH)
    val_dataset = RelationDataset(val_data.reset_index(drop=True), tokenizer, MAX_LENGTH)
    
    # Create dataloaders
    train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE)
    
    # Initialize model
    print("Initializing model...")
    model = RelationClassifier(MODEL_NAME, num_labels=len(LABELS), dropout=DROPOUT)
    
    # Resize token embeddings to accommodate new special tokens
    model.bert.resize_token_embeddings(len(tokenizer))
    
    model.to(device)
    
    # Loss and optimizer
    criterion = nn.CrossEntropyLoss()
    optimizer = torch.optim.AdamW(model.parameters(), lr=LEARNING_RATE)
    
    # Training loop
    print("\nStarting training...")
    best_f1 = 0
    
    for epoch in range(EPOCHS):
        print(f"\nEpoch {epoch + 1}/{EPOCHS}")
        
        train_loss, train_f1 = train_epoch(model, train_loader, optimizer, criterion, device)
        val_loss, val_f1, val_preds, val_labels = evaluate(model, val_loader, criterion, device)
        
        print(f"Train Loss: {train_loss:.4f} | Train F1: {train_f1:.4f}")
        print(f"Val Loss: {val_loss:.4f} | Val F1: {val_f1:.4f}")
        
        # Save best model
        if val_f1 > best_f1:
            best_f1 = val_f1
            torch.save(model.state_dict(), 'best_model.pt')
            print(f"✓ Best model saved with F1: {best_f1:.4f}")
    
    # Load best model for final evaluation
    print("\nLoading best model for final evaluation...")
    model.load_state_dict(torch.load('best_model.pt'))
    
    # Final validation
    val_loss, val_f1, val_preds, val_labels = evaluate(model, val_loader, criterion, device)
    print(f"\nFinal Validation F1 (Macro): {val_f1:.4f}")
    
    # Detailed classification report
    print("\nClassification Report:")
    print(classification_report(val_labels, val_preds, target_names=LABELS, digits=4))
    
    # Generate predictions for test sets
    print("\n" + "="*80)
    print("Generating predictions for test sets...")
    
    # Public test
    print("\nProcessing public test...")
    public_test_df = pd.read_csv('nlp_public_test/public_test/public_test.csv')
    public_test_dataset = RelationDataset(public_test_df, tokenizer, MAX_LENGTH, is_test=True)
    public_test_loader = DataLoader(public_test_dataset, batch_size=BATCH_SIZE)
    
    public_predictions = predict(model, public_test_loader, device)
    public_labels = [id2label[pred] for pred in public_predictions]
    
    # Save public test submission
    public_submission = pd.DataFrame({
        'id': public_test_df['id'],
        'predict_label': public_labels
    })
    public_submission.to_csv('public_test_submission.csv', index=False)
    print(f"✓ Public test submission saved to: public_test_submission.csv")
    
    # Private test
    print("\nProcessing private test...")
    private_test_df = pd.read_csv('nlp_private_test/private_test/private_test.csv')
    private_test_dataset = RelationDataset(private_test_df, tokenizer, MAX_LENGTH, is_test=True)
    private_test_loader = DataLoader(private_test_dataset, batch_size=BATCH_SIZE)
    
    private_predictions = predict(model, private_test_loader, device)
    private_labels = [id2label[pred] for pred in private_predictions]
    
    # Save private test submission
    private_submission = pd.DataFrame({
        'id': private_test_df['id'],
        'predict_label': private_labels
    })
    private_submission.to_csv('private_test_submission.csv', index=False)
    print(f"✓ Private test submission saved to: private_test_submission.csv")
    
    print("\n" + "="*80)
    print("Training and prediction completed!")
    print(f"Best Validation Macro F1: {best_f1:.4f}")


if __name__ == '__main__':
    main()
