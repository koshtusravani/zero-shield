from flask import Flask, render_template, request, jsonify
import joblib
import numpy as np
import pandas as pd

app = Flask(__name__)

model = joblib.load('stacking_model.joblib')
encoder = joblib.load('onehot_encoder.joblib')
label_encoder = joblib.load('label_encoder.joblib')
scalerr = joblib.load('scaler.joblib')

numeric_cols =['Packet Length', 'Anomaly Scores', 'DayOfWeek', 'Protocol_TCP',
       'Protocol_UDP', 'Packet Type_Data', 'Traffic Type_FTP',
       'Traffic Type_HTTP', 'Attack Type_Intrusion', 'Attack Type_Malware',
       'Alerts/Warnings_yes', 'Malware Indicators_No Detection',
       'Action Taken_Ignored', 'Action Taken_Logged',
       'Severity_Anomaly_Interaction']

@app.route('/')
def index():
    return render_template('index.html')


@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()
        print("Received data:", data)

        # Type conversion
        data['Packet Length'] = float(data['Packet Length'])
        data['Anomaly Scores'] = float(data['Anomaly Scores'])
        data['DayOfWeek'] = int(data['DayOfWeek'])
        data['Protocol'] = data['Protocol'].upper()
        data['Packet Type'] = data['Packet Type'].title()
        data['Traffic Type'] = data['Traffic Type'].upper()
        data['Attack Type'] = data['Attack Type'].title()
        data['Alerts/Warnings'] = data['Alerts/Warnings'].lower()
        data['Malware Indicators'] = data['Malware Indicators'].title()
        data['Action Taken'] = data['Action Taken'].title()

        input_df = pd.DataFrame([data])

        encoded_input = encoder.transform(input_df[['Protocol','Packet Type','Traffic Type', 'Attack Type', 'Alerts/Warnings', 'Malware Indicators', 'Action Taken']])
        encoded_df = pd.DataFrame(encoded_input, columns=encoder.get_feature_names_out(['Protocol','Packet Type','Traffic Type', 'Attack Type', 'Alerts/Warnings', 'Malware Indicators', 'Action Taken']))

        input_df = input_df.drop(columns=['Protocol','Packet Type','Traffic Type', 'Attack Type', 'Alerts/Warnings', 'Malware Indicators', 'Action Taken'])
        input_df = pd.concat([input_df.reset_index(drop=True), encoded_df.reset_index(drop=True)], axis=1)

        input_df['Severity_Anomaly_Interaction'] = input_df['Anomaly Scores'] * 1.1

        input_df[numeric_cols] = scalerr.transform(input_df[numeric_cols])

        pred_encoded = model.predict(input_df)[0]
        pred_label = label_encoder.inverse_transform([pred_encoded])[0]

        return jsonify({'prediction': pred_label})
    
    except Exception as e:
        print("Prediction error:", e)
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True)

