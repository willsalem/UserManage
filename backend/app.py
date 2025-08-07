from flask import Flask, request, jsonify
from flask_cors import CORS
import subprocess

app = Flask(__name__)
CORS(app)

@app.route('/api/users', methods=['GET'])
def get_users():
    users = [
        {"username": "salem", "full_name": "Fiogbe Will Salem"},
        {"username": "amina", "full_name": "Amina Tchabi"},
    ]
    return jsonify(users)


if __name__ == '__main__':
    app.run(debug=True, host="0.0.0.0")
