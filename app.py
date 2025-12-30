"""
Flask API Backend for Relation Classification
Provides endpoints for single sentence prediction and batch CSV processing
"""

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import torch
import pandas as pd
import io
import os
from transformers import BertTokenizer
from relation_classifier import RelationClassifier, LABELS, id2label

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Global variables for model and tokenizer
model = None
tokenizer = None
device = None

MODEL_NAME = 'google/bert_uncased_L-4_H-256_A-4'
MODEL_PATH = 'best_model.pt'
MAX_LENGTH = 128


def load_model():
    """Load the trained model and tokenizer"""
    global model, tokenizer, device
    
    print("Loading model...")
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    
    # Load tokenizer
    tokenizer = BertTokenizer.from_pretrained(MODEL_NAME)
    special_tokens = {'additional_special_tokens': ['[E1]', '[/E1]', '[E2]', '[/E2]']}
    tokenizer.add_special_tokens(special_tokens)
    
    # Load model
    model = RelationClassifier(MODEL_NAME, num_labels=len(LABELS))
    model.bert.resize_token_embeddings(len(tokenizer))
    
    if os.path.exists(MODEL_PATH):
        model.load_state_dict(torch.load(MODEL_PATH, map_location=device))
        model.to(device)
        model.eval()
        print(f"Model loaded successfully on {device}")
    else:
        raise FileNotFoundError(f"Model file not found: {MODEL_PATH}")


def preprocess_sentence(sentence):
    """Preprocess sentence by replacing entity tags"""
    sentence = sentence.replace('<e1>', '[E1]')
    sentence = sentence.replace('</e1>', '[/E1]')
    sentence = sentence.replace('<e2>', '[E2]')
    sentence = sentence.replace('</e2>', '[/E2]')
    return sentence


def predict_sentence(sentence):
    """Make prediction for a single sentence"""
    # Preprocess
    processed = preprocess_sentence(sentence)
    
    # Tokenize
    encoding = tokenizer(
        processed,
        max_length=MAX_LENGTH,
        padding='max_length',
        truncation=True,
        return_tensors='pt'
    )
    
    input_ids = encoding['input_ids'].to(device)
    attention_mask = encoding['attention_mask'].to(device)
    
    # Predict
    with torch.no_grad():
        logits = model(input_ids, attention_mask)
        pred_id = torch.argmax(logits, dim=1).item()
        probabilities = torch.softmax(logits, dim=1)[0]
        confidence = probabilities[pred_id].item()
    
    predicted_label = id2label[pred_id]
    
    # Get top 3 predictions
    top3_probs, top3_indices = torch.topk(probabilities, k=min(3, len(LABELS)))
    top3_predictions = [
        {
            'label': id2label[idx.item()],
            'confidence': prob.item()
        }
        for idx, prob in zip(top3_indices, top3_probs)
    ]
    
    return {
        'predicted_label': predicted_label,
        'confidence': confidence,
        'top3_predictions': top3_predictions
    }


@app.route('/')
def home():
    """Health check endpoint"""
    return jsonify({
        'status': 'running',
        'message': 'Relation Classification API',
        'model': MODEL_NAME,
        'num_labels': len(LABELS)
    })


@app.route('/api/predict', methods=['POST'])
def predict():
    """
    Predict relation for a single sentence
    Request body: {"sentence": "The <e1>author</e1> uses a <e2>tool</e2>."}
    """
    try:
        data = request.get_json()
        
        if not data or 'sentence' not in data:
            return jsonify({'error': 'Missing sentence in request body'}), 400
        
        sentence = data['sentence']
        
        if not sentence.strip():
            return jsonify({'error': 'Empty sentence'}), 400
        
        # Check if sentence contains entity markers
        if '<e1>' not in sentence or '<e2>' not in sentence:
            return jsonify({
                'error': 'Sentence must contain entity markers: <e1>...</e1> and <e2>...</e2>'
            }), 400
        
        result = predict_sentence(sentence)
        
        return jsonify({
            'success': True,
            'sentence': sentence,
            'prediction': result
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/predict-batch', methods=['POST'])
def predict_batch():
    """
    Predict relations for multiple sentences from CSV
    Request: multipart/form-data with 'file' field containing CSV
    CSV format: id,sentence
    """
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({'error': 'Empty filename'}), 400
        
        if not file.filename.endswith('.csv'):
            return jsonify({'error': 'File must be CSV format'}), 400
        
        # Read CSV
        df = pd.read_csv(file)
        
        if 'sentence' not in df.columns:
            return jsonify({'error': 'CSV must contain "sentence" column'}), 400
        
        # Make predictions
        predictions = []
        for idx, row in df.iterrows():
            sentence = row['sentence']
            result = predict_sentence(sentence)
            
            pred_row = {
                'sentence': sentence,
                'predicted_label': result['predicted_label'],
                'confidence': result['confidence']
            }
            
            # Add id if exists
            if 'id' in row:
                pred_row['id'] = row['id']
            
            predictions.append(pred_row)
        
        # Create result DataFrame
        result_df = pd.DataFrame(predictions)
        
        # Reorder columns if id exists
        if 'id' in result_df.columns:
            cols = ['id', 'sentence', 'predicted_label', 'confidence']
            result_df = result_df[cols]
        
        return jsonify({
            'success': True,
            'total_samples': len(predictions),
            'predictions': predictions
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/predict-batch-download', methods=['POST'])
def predict_batch_download():
    """
    Predict relations for CSV and return downloadable CSV file
    """
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({'error': 'Empty filename'}), 400
        
        if not file.filename.endswith('.csv'):
            return jsonify({'error': 'File must be CSV format'}), 400
        
        # Read CSV
        df = pd.read_csv(file)
        
        if 'sentence' not in df.columns:
            return jsonify({'error': 'CSV must contain "sentence" column'}), 400
        
        # Make predictions
        predictions = []
        confidences = []
        
        for idx, row in df.iterrows():
            sentence = row['sentence']
            result = predict_sentence(sentence)
            predictions.append(result['predicted_label'])
            confidences.append(result['confidence'])
        
        # Add predictions to dataframe
        df['predicted_label'] = predictions
        df['confidence'] = confidences
        
        # Create CSV in memory
        output = io.StringIO()
        df.to_csv(output, index=False)
        output.seek(0)
        
        # Convert to bytes
        mem = io.BytesIO()
        mem.write(output.getvalue().encode('utf-8'))
        mem.seek(0)
        
        return send_file(
            mem,
            mimetype='text/csv',
            as_attachment=True,
            download_name='predictions.csv'
        )
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/labels', methods=['GET'])
def get_labels():
    """Get all available relation labels"""
    return jsonify({
        'success': True,
        'labels': LABELS,
        'total': len(LABELS)
    })


@app.route('/api/examples', methods=['GET'])
def get_examples():
    """Get example sentences for testing"""
    examples = [
        {
            'sentence': 'The <e1>author</e1> of a keygen uses a <e2>disassembler</e2> to look at the raw assembly code.',
            'expected': 'Instrument-Agency(e2,e1)'
        },
        {
            'sentence': 'The <e1>company</e1> is located in <e2>San Francisco</e2>.',
            'expected': 'Entity-Origin(e1,e2)'
        },
        {
            'sentence': 'The <e1>cup</e1> was filled with hot <e2>coffee</e2>.',
            'expected': 'Content-Container(e2,e1)'
        },
        {
            'sentence': 'The <e1>wheel</e1> is a part of the <e2>car</e2>.',
            'expected': 'Component-Whole(e1,e2)'
        },
        {
            'sentence': 'The <e1>virus</e1> causes the <e2>disease</e2>.',
            'expected': 'Cause-Effect(e1,e2)'
        }
    ]
    
    return jsonify({
        'success': True,
        'examples': examples
    })


if __name__ == '__main__':
    # Load model on startup
    try:
        load_model()
        print("\n" + "="*80)
        print("Starting Flask API Server...")
        print("="*80)
        print(f"Model: {MODEL_NAME}")
        print(f"Device: {device}")
        print(f"Number of labels: {len(LABELS)}")
        print("\nAPI Endpoints:")
        print("  - GET  /                           - Health check")
        print("  - POST /api/predict                - Single prediction")
        print("  - POST /api/predict-batch          - Batch prediction (JSON)")
        print("  - POST /api/predict-batch-download - Batch prediction (CSV download)")
        print("  - GET  /api/labels                 - Get all labels")
        print("  - GET  /api/examples               - Get example sentences")
        print("\nServer running on: http://localhost:5000")
        print("="*80 + "\n")
        
        app.run(host='0.0.0.0', port=5000, debug=False)
        
    except Exception as e:
        print(f"Error loading model: {e}")
        print("Please ensure 'best_model.pt' exists in the current directory.")
