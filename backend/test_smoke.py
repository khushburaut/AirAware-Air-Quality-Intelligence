from fastapi.testclient import TestClient
from main import app


def test_airaware_end_to_end():
    with TestClient(app) as client:
        # Health
        health = client.get("/api/health")
        assert health.status_code == 200
        assert health.json()["status"] == "ok"

        # Location search & reverse geocode
        search = client.get("/api/locations/search?q=Tokyo")
        assert search.status_code == 200
        assert len(search.json()["results"]) >= 1

        # Module 1: Monitoring (Demo mode deterministic check)
        mon = client.get("/api/air-quality/current?lat=28.6139&lon=77.2090&city=New%20Delhi&demo=true")
        assert mon.status_code == 200
        mon_data = mon.json()
        assert mon_data["is_demo"] is True
        assert mon_data["category"] in {"Good", "Moderate", "Poor", "Very Poor", "Severe"}
        assert len(mon_data["hotspots"]) >= 4

        # Module 2: AI Predictions
        pred = client.get("/api/predictions?lat=28.6139&lon=77.2090&city=New%20Delhi&demo=true")
        assert pred.status_code == 200
        pred_data = pred.json()
        assert len(pred_data["hourly_24h"]) == 24
        assert len(pred_data["daily_7d"]) == 7
        assert len(pred_data["contributors"]) >= 4
        assert pred_data["model_metadata"]["is_demo"] is True

        # Module 3: Advisory & Report download
        adv = client.get("/api/advisory?lat=28.6139&lon=77.2090&city=New%20Delhi&profile=respiratory&demo=true")
        assert adv.status_code == 200
        adv_data = adv.json()
        assert len(adv_data["activities"]) == 4
        assert len(adv_data["safer_windows"]) >= 1
        assert "medical" in adv_data["disclaimer"].lower()

        rep = client.get("/api/advisory/report?lat=28.6139&lon=77.2090&city=New%20Delhi&demo=true")
        assert rep.status_code == 200
        assert "AirAware" in rep.text

        # Settings persistence round-trip
        cur_settings = client.get("/api/settings").json()
        cur_settings["aqi_alert_threshold"] = 140
        upd = client.put("/api/settings", json=cur_settings)
        assert upd.status_code == 200
        assert upd.json()["aqi_alert_threshold"] == 140

        # Restore default threshold 150
        cur_settings["aqi_alert_threshold"] = 150
        client.put("/api/settings", json=cur_settings)


if __name__ == "__main__":
    test_airaware_end_to_end()
    print("ALL_SMOKE_TESTS_PASSED")
