"""Keep both street endpoints on the same location and transport rules."""
import unittest
from unittest.mock import Mock, patch

import server


class NearbyStreetsTests(unittest.TestCase):
    def setUp(self):
        self.client = server.app.test_client()

    def test_bounds_are_checked_before_making_upstream_requests(self):
        for suffix, latitude, longitude in [
            ("", "latitude", "longitude"),
            ("-enhanced", "lat", "lng"),
        ]:
            for body in [
                {latitude: 91, longitude: 0},
                {latitude: 0, longitude: -181},
                {latitude: 0, longitude: 0, "radius": 2001},
                {latitude: 0, longitude: 0, "radius": "NaN"},
                {latitude: True, longitude: 0},
            ]:
                with self.subTest(route=suffix, body=body), patch.object(server.requests, "post") as upstream:
                    response = self.client.post(f"/api/nearby-streets{suffix}", json=body)
                    self.assertEqual(response.status_code, 400)
                    upstream.assert_not_called()

    def test_zero_coordinates_use_verified_https_and_bounded_queries(self):
        upstream_response = Mock(status_code=200)
        upstream_response.json.return_value = {"elements": []}
        for suffix, body, limit in [
            ("", {"latitude": 0, "longitude": 0}, 20),
            ("-enhanced", {"lat": 0, "lng": 0, "radius": 2000}, 100),
        ]:
            with self.subTest(route=suffix), patch.object(server.requests, "post", return_value=upstream_response) as upstream:
                with patch.object(server.Nominatim, "reverse", return_value=None):
                    response = self.client.post(f"/api/nearby-streets{suffix}", json=body)
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.get_json(), {"success": True, "streets": []})
                url, = upstream.call_args.args
                self.assertEqual(url, "https://overpass-api.de/api/interpreter")
                self.assertIn(f"out geom {limit};", upstream.call_args.kwargs["data"])
                self.assertFalse(upstream.call_args.kwargs["allow_redirects"])
