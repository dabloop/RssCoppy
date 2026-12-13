from flask import Flask, jsonify, request
from fetcher import fetch_html
from parser import generic_parse
from flask_cors import CORS

app = Flask(__name__)
CORS(app)
@app.route('/posts', methods=['GET'])
def get_posts():
    url = request.args.get("url")
    if url is None:
        return jsonify({"error": "Missing url."}), 400
    
    plain_html = fetch_html(url)
    if plain_html is None:
        return jsonify({"error": "Failed to fetch the URL."}), 500
    
    posts = generic_parse(plain_html, url)

    return jsonify({"url": url, "posts": posts, "count": len(posts)})

if __name__ == "__main__":
    app.run(debug=True)