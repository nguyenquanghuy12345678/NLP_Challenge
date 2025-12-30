# Quick Start Guide - Relation Classification Challenge

## 🚀 Solution Overview

This solution uses **BERT (google/bert_uncased_L-4_H-256_A-4)** to classify semantic relationships between two entities in English sentences.

### Key Features:
- ✅ Uses specified BERT architecture (L-4_H-256_A-4)
- ✅ Handles 18 relation labels including directional variants
- ✅ Entity-aware tokenization with special markers
- ✅ Macro F1 evaluation metric
- ✅ Stratified train/validation split
- ✅ Automatic submission file generation

---

## 📊 Dataset Summary

| Split | Samples |
|-------|---------|
| Training | 1,919 |
| Public Test | 480 |
| Private Test | 407 |
| **Total** | **2,806** |

**Labels**: 18 relation types (17 directional + Other)

---

## 🔧 Installation & Setup

### 1. Activate Python Environment
The virtual environment is already configured at:
```
D:\CODE_WORD\NLP_Challenge\.venv
```

### 2. Install Dependencies (already done)
```bash
pip install -r requirements.txt
```

**Installed packages:**
- pandas
- torch
- transformers
- scikit-learn
- numpy
- tqdm

---

## 🎯 Training & Prediction

### Option 1: Full Training Pipeline (Currently Running)
```bash
python relation_classifier.py
```

**This script will:**
1. Load and preprocess training data
2. Split into train (85%) and validation (15%)
3. Train for 10 epochs with progress tracking
4. Save best model based on validation Macro F1
5. Generate predictions for both test sets
6. Create submission CSV files

**Training Progress:**
- ✅ Model downloading: Done
- 🔄 Training: Epoch 1/10 in progress
- ⏳ Estimated time: ~10-15 minutes on CPU

### Option 2: Inference Only (After Training)
If you already have `best_model.pt`, run:
```bash
python inference.py
```

---

## 📁 Output Files

After training completes, you'll have:

| File | Description |
|------|-------------|
| `best_model.pt` | Best model checkpoint (based on validation F1) |
| `public_test_submission.csv` | Public test predictions |
| `private_test_submission.csv` | Private test predictions |

### Submission Format:
```csv
id,predict_label
1,Content-Container(e2,e1)
2,Other
3,Entity-Destination(e1,e2)
...
```

---

## 🏗️ Model Architecture

```
Input Sentence with Entity Tags
         ↓
Replace tags: <e1> → [E1], </e1> → [/E1], etc.
         ↓
BERT Tokenizer (with special tokens)
         ↓
BERT Encoder (L=4, H=256, A=4)
         ↓
[CLS] Token Representation
         ↓
Dropout (0.3)
         ↓
Linear Classifier (256 → 18)
         ↓
Softmax → Predicted Label
```

---

## 📈 Training Details

### Hyperparameters:
- **Model**: google/bert_uncased_L-4_H-256_A-4
- **Max Length**: 128 tokens
- **Batch Size**: 16
- **Learning Rate**: 2e-5
- **Optimizer**: AdamW
- **Epochs**: 10
- **Dropout**: 0.3
- **Validation Split**: 15% (stratified)

### Special Tokens:
- `[E1]` - Start of entity 1
- `[/E1]` - End of entity 1
- `[E2]` - Start of entity 2
- `[/E2]` - End of entity 2

---

## 📊 Monitoring Training

The training script displays:
- ✅ Real-time loss per batch
- ✅ Train/Val loss after each epoch
- ✅ Train/Val Macro F1 score
- ✅ Best model checkpoint indicator
- ✅ Final classification report

Example output:
```
Epoch 1/10
Training: 100%|████████| 102/102 [01:30<00:00, 1.13it/s, loss=2.45]
Train Loss: 2.5643 | Train F1: 0.3210
Val Loss: 2.1234 | Val F1: 0.4567
✓ Best model saved with F1: 0.4567
```

---

## 🎓 Example Predictions

**Input:**
```
"The <e1>author</e1> of a keygen uses a <e2>disassembler</e2> to look at the raw assembly code."
```

**Expected Output:**
```
Instrument-Agency(e2,e1)
```
(The disassembler is used by the author)

---

## 📝 Files in Project

| File | Purpose |
|------|---------|
| `relation_classifier.py` | Main training & prediction script |
| `inference.py` | Quick inference on trained model |
| `analyze_data.py` | Dataset analysis and statistics |
| `requirements.txt` | Python dependencies |
| `README.md` | Detailed documentation |
| `QUICK_START.md` | This guide |

---

## ⚠️ Important Notes

1. **Model Constraint**: Uses only `google/bert_uncased_L-4_H-256_A-4` as required
2. **No External Data**: Trained only on provided training set
3. **Evaluation**: Macro F1 ensures balanced performance across all 18 classes
4. **Submission**: One prediction per sample, exact label match required

---

## 🐛 Troubleshooting

### If training is interrupted:
The script automatically saves the best model. You can:
1. Resume by running `inference.py` if model exists
2. Or restart `relation_classifier.py` for fresh training

### Low validation F1:
- Model is small (L=4, H=256) - expect F1 around 0.60-0.75
- Consider training for more epochs
- Check label distribution for class imbalance

### Memory issues:
- Reduce batch size in script (default: 16)
- Model is already small (~45MB)

---

## 📞 Quick Commands

```bash
# Check training progress (in terminal)
# Training is running in background

# After training completes, verify outputs:
ls *.csv
ls *.pt

# Run inference only:
python inference.py

# Analyze dataset:
python analyze_data.py
```

---

## ✅ Checklist

- [x] Python environment configured
- [x] Dependencies installed
- [x] Training script created
- [x] Inference script ready
- [x] Training in progress
- [ ] Training completed (wait ~10-15 min)
- [ ] Submission files generated
- [ ] Ready to submit!

---

**Current Status**: 🔄 Training Epoch 1/10...

The model is currently training. Once completed, submission files will be automatically generated!
