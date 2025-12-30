import pandas as pd

# Read training data
train_df = pd.read_csv('nlp_train/train/train.csv')

# Get unique labels
unique_labels = sorted(train_df['label'].unique().tolist())
print(f"Number of unique labels: {len(unique_labels)}")
print("\nAll labels:")
for i, label in enumerate(unique_labels, 1):
    count = len(train_df[train_df['label'] == label])
    print(f"{i:2d}. {label:40s} ({count:4d} samples)")

print(f"\nTotal training samples: {len(train_df)}")

# Check test data
public_test_df = pd.read_csv('nlp_public_test/public_test/public_test.csv')
private_test_df = pd.read_csv('nlp_private_test/private_test/private_test.csv')

print(f"\nPublic test samples: {len(public_test_df)}")
print(f"Private test samples: {len(private_test_df)}")

# Show sample sentence
print("\n" + "="*80)
print("Sample training example:")
sample = train_df.iloc[0]
print(f"Sentence: {sample['sentence']}")
print(f"Label: {sample['label']}")
