from flask import Flask, request, jsonify
import numpy as np
import os
import tensorflow as tf
from tensorflow.keras.applications.resnet50 import ResNet50, preprocess_input
from tensorflow.keras.preprocessing import image
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

app = Flask(__name__)

# Load ResNet50 model pre-trained on ImageNet
# We use include_top=False to get feature vectors instead of classification
model = ResNet50(weights='imagenet', include_top=False, pooling='avg')

def extract_features(img_path):
    try:
        img = image.load_img(img_path, target_size=(224, 224))
        img_array = image.img_to_array(img)
        expanded_img_array = np.expand_dims(img_array, axis=0)
        preprocessed_img = preprocess_input(expanded_img_array)
        features = model.predict(preprocessed_img)
        flattened_features = features.flatten()
        normalized_features = flattened_features / np.linalg.norm(flattened_features)
        return normalized_features
    except Exception as e:
        print(f"Error extracting image features: {e}")
        return None

def calculate_text_similarity(text1, text2):
    try:
        if not text1 or not text2:
            return 0.0
        vectorizer = TfidfVectorizer().fit_transform([text1, text2])
        vectors = vectorizer.toarray()
        return cosine_similarity(vectors)[0][1]
    except Exception as e:
        print(f"Error calculating text similarity: {e}")
        return 0.0

@app.route('/api/match', methods=['POST'])
def match_item():
    """
    Expects JSON: 
    { 
        "image_path": "path/img.jpg", 
        "title": "Item title",
        "description": "Item description",
        "target_items": [
            {"id": 1, "photo_url": "path/target.jpg", "title": "t1", "description": "d1"},
            ...
        ]
    }
    """
    data = request.json
    if not data or 'target_items' not in data:
         return jsonify({'error': 'Missing targets'}), 400

    main_img_path = data.get('image_path')
    main_text = f"{data.get('title', '')} {data.get('description', '')}".strip()
    
    main_features = None
    if main_img_path and os.path.exists(main_img_path):
        main_features = extract_features(main_img_path)
    
    matches = []
    
    for target in data['target_items']:
        target_id = target.get('id')
        target_img_path = target.get('photo_url') 
        target_text = f"{target.get('title', '')} {target.get('description', '')}".strip()
        
        # 1. Image Similarity
        img_sim = 0.0
        if main_features is not None and target_img_path and os.path.exists(target_img_path):
            target_features = extract_features(target_img_path)
            if target_features is not None:
                img_sim = float(cosine_similarity([main_features], [target_features])[0][0])
        
        # 2. Text Similarity
        text_sim = float(calculate_text_similarity(main_text, target_text))
        
        # 3. Combined Score (Weighted Average: 60% Image, 40% Text)
        # If no image is available, text similarity counts for 100%
        if main_features is None or not (target_img_path and os.path.exists(target_img_path)):
            final_score = text_sim * 100
        else:
            final_score = (img_sim * 0.6 + text_sim * 0.4) * 100
            
        if final_score >= 50.0: # Return everything above 50% for processing in backend
            matches.append({
                "item_id": target_id,
                "similarity_score": round(final_score, 2),
                "image_sim": round(img_sim * 100, 2),
                "text_sim": round(text_sim * 100, 2)
            })
            
    matches.sort(key=lambda x: x['similarity_score'], reverse=True)
    
    return jsonify({
        'status': 'success',
        'matches': matches
    })

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "AI Service running ResNet50 + TF-IDF"}), 200

if __name__ == '__main__':
    app.run(debug=False, port=5000)
