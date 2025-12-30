"""
Quick inference script for generating predictions using trained model
"""

import torch
import pandas as pd
from torch.utils.data import DataLoader
from transformers import BertTokenizer
from relation_classifier import RelationClassifier, RelationDataset, LABELS, id2label
from tqdm import tqdm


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
    MODEL_NAME = 'google/bert_uncased_L-4_H-256_A-4'
    MAX_LENGTH = 128
    BATCH_SIZE = 16
    MODEL_PATH = 'best_model.pt'
    
    # Set device
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print(f"Using device: {device}")
    
    # Load tokenizer
    print("Loading tokenizer...")
    tokenizer = BertTokenizer.from_pretrained(MODEL_NAME)
    special_tokens = {'additional_special_tokens': ['[E1]', '[/E1]', '[E2]', '[/E2]']}
    tokenizer.add_special_tokens(special_tokens)
    
    # Initialize model
    print("Loading model...")
    model = RelationClassifier(MODEL_NAME, num_labels=len(LABELS))
    model.bert.resize_token_embeddings(len(tokenizer))
    model.load_state_dict(torch.load(MODEL_PATH, map_location=device))
    model.to(device)
    model.eval()
    
    print("\nGenerating predictions...")
    
    # Public test
    print("\n1. Processing public test set...")
    public_test_df = pd.read_csv('nlp_public_test/public_test/public_test.csv')
    public_test_dataset = RelationDataset(public_test_df, tokenizer, MAX_LENGTH, is_test=True)
    public_test_loader = DataLoader(public_test_dataset, batch_size=BATCH_SIZE)
    
    public_predictions = predict(model, public_test_loader, device)
    public_labels = [id2label[pred] for pred in public_predictions]
    
    public_submission = pd.DataFrame({
        'id': public_test_df['id'],
        'predict_label': public_labels
    })
    public_submission.to_csv('public_test_submission.csv', index=False)
    print(f"   ✓ Saved: public_test_submission.csv ({len(public_submission)} predictions)")
    
    # Show distribution
    print("\n   Label distribution:")
    label_counts = public_submission['predict_label'].value_counts()
    for label, count in label_counts.head(10).items():
        print(f"      {label}: {count}")
    
    # Private test
    print("\n2. Processing private test set...")
    private_test_df = pd.read_csv('nlp_private_test/private_test/private_test.csv')
    private_test_dataset = RelationDataset(private_test_df, tokenizer, MAX_LENGTH, is_test=True)
    private_test_loader = DataLoader(private_test_dataset, batch_size=BATCH_SIZE)
    
    private_predictions = predict(model, private_test_loader, device)
    private_labels = [id2label[pred] for pred in private_predictions]
    
    private_submission = pd.DataFrame({
        'id': private_test_df['id'],
        'predict_label': private_labels
    })
    private_submission.to_csv('private_test_submission.csv', index=False)
    print(f"   ✓ Saved: private_test_submission.csv ({len(private_submission)} predictions)")
    
    # Show distribution
    print("\n   Label distribution:")
    label_counts = private_submission['predict_label'].value_counts()
    for label, count in label_counts.head(10).items():
        print(f"      {label}: {count}")
    
    print("\n" + "="*80)
    print("Prediction completed successfully!")


if __name__ == '__main__':
    main()
