from flask import Flask, jsonify, request
from flask_cors import CORS
import requests
import random
import math

app = Flask(__name__)
CORS(app)

# 1. Math Upgrade: Haversine Formula for GPS coordinates (straight-line filter)
def calculate_gps_distance(lat1, lon1, lat2, lon2):
    R = 6371.0 # Earth radius in kilometers
    dLat = math.radians(lat2 - lat1)
    dLon = math.radians(lon2 - lon1)
    a = math.sin(dLat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dLon/2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    return R * c

# 2. Data Layer: Fetch live hospitals/clinics from OpenStreetMap API
def fetch_live_hospitals(user_lat, user_lon):
    overpass_url = "http://overpass-api.de/api/interpreter"
    overpass_query = f"""
    [out:json];
    (
      nwr["amenity"="hospital"](around:15000,{user_lat},{user_lon});
      nwr["amenity"="clinic"](around:15000,{user_lat},{user_lon});
      nwr["amenity"="doctors"](around:15000,{user_lat},{user_lon});
    );
    out center;
    """
    headers = {'User-Agent': 'ResQGo_Emergency_Routing_mohsindevstudio/1.0'}
    
    try:
        response = requests.get(overpass_url, params={'data': overpass_query}, headers=headers)
        if response.status_code != 200:
            return []
        data = response.json()
        
        real_hospitals = []
        for element in data.get('elements', []):
            if 'tags' in element and 'name' in element['tags']:
                lat = element.get('lat') or element.get('center', {}).get('lat')
                lon = element.get('lon') or element.get('center', {}).get('lon')
                if lat and lon:
                    real_hospitals.append({
                        "name": element['tags']['name'],
                        "lat": lat,
                        "lon": lon,
                        "rating": round(random.uniform(2.5, 5.0), 1) 
                    })
        return real_hospitals
    except Exception as e:
        print(f"OSM Fetch Error: {e}")
        return []

# 3. Routing Layer: Get real-world driving distance from OSRM API
def get_driving_distance(lat1, lon1, lat2, lon2):
    url = f"http://router.project-osrm.org/route/v1/driving/{lon1},{lat1};{lon2},{lat2}?overview=false"
    try:
        response = requests.get(url)
        if response.status_code == 200:
            data = response.json()
            return data['routes'][0]['distance'] / 1000.0 # Convert meters to km
    except Exception as e:
        print(f"OSRM Error: {e}")
    return None

# 4. Upgraded AI Layer: Linear Regression considering Transport Mode
def predict_eta(distance, traffic_level, time_of_day, mode):
    beta_0 = 5.0  # Base preparation/dispatch time in minutes
    
    if mode == 'ambulance':
        beta_1 = 1.8  # Fast speed per km
        beta_2 = 0.5  # Sirens reduce traffic delays significantly
    elif mode == 'bike':
        beta_1 = 4.0  # Slower speed per km
        beta_2 = 1.0  # Can easily weave through stagnant traffic
    else:  # 'car'
        beta_1 = 2.5  
        beta_2 = 3.0  # Heavily impacted by heavy traffic gridlock
        
    beta_3 = 2.0 if time_of_day in [8, 9, 17, 18] else 0.0 # Rush hour penalty
    
    eta = beta_0 + (beta_1 * distance) + (beta_2 * traffic_level) + beta_3
    return round(eta, 2)

# 5. AI Decision Endpoint: Rule-Based Scoring Agent
@app.route('/find-best-hospital', methods=['POST'])
def find_best_hospital():
    data = request.json
    user_lat = data.get('lat')
    user_lon = data.get('lon')
    
    hospitals = fetch_live_hospitals(user_lat, user_lon)
    if not hospitals:
        return jsonify({"error": "No facilities found within 15km."}), 404
        
    best_hospital = None
    highest_score = -float('inf')
    straight_line_dist = 0
    
    for h in hospitals:
        dist_km = calculate_gps_distance(user_lat, user_lon, h['lat'], h['lon'])
        ai_score = h['rating'] - (dist_km * 0.5) # AI weighting formula
        
        if ai_score > highest_score:
            highest_score = ai_score
            best_hospital = h
            straight_line_dist = dist_km
            
    # Pinpoint OSRM driving distance strictly for the winner to protect performance
    real_driving_distance = get_driving_distance(user_lat, user_lon, best_hospital['lat'], best_hospital['lon'])
    final_distance = real_driving_distance if real_driving_distance else straight_line_dist
            
    return jsonify({
        "hospital_name": best_hospital['name'],
        "rating": best_hospital['rating'],
        "distance_km": round(final_distance, 2),
        "lat": best_hospital['lat'],
        "lon": best_hospital['lon']
    })

# 6. Predict ETA Endpoint
@app.route('/predict-time', methods=['POST'])
def predict_time():
    data = request.json
    distance = data.get('distance')
    traffic = data.get('traffic_level')
    time = data.get('time_of_day')
    mode = data.get('transport_mode', 'car')
    
    eta = predict_eta(distance, traffic, time, mode)
    return jsonify({"estimated_time_minutes": eta})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)