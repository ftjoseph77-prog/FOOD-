AJIET Campus Navigator
======================
A mobile-friendly campus map with shortest-route finder and an AR (camera + compass) arrow.

FILES
index.html          Home page: choose From / To, see the route on the map and step list
style.css           Styles for both pages
script.js           Map drawing and route UI for index.html
campus-map.js       Campus data (places, paths, GPS origin) and routing code
ar-navigation.html  AR page: camera view with a direction arrow
ar-navigation.js    AR logic: GPS, compass, distance, next stop
README.txt          This file

PUT IT ON GITHUB PAGES
1. Unzip, then upload all files to the root of your repository (main branch).
2. Settings > Pages > Deploy from a branch > main > / (root) > Save.
3. Open https://<username>.github.io/<repo>/ after 1-2 minutes.
   AR needs HTTPS (GitHub Pages is HTTPS) and the visitor must allow camera, location and motion.

MAKE IT ACCURATE (important)
The places and paths in campus-map.js are a SAMPLE.
1. Set CAMPUS.origin to the real GPS position of the Main Gate (lat, lon).
2. For each place set x (metres east of the gate) and y (metres north of the gate).
3. Edit CAMPUS.edges so they match the real walking paths.

NEW PAGES
attendance.html + attendance.js (demo: saved per browser, no login)
faculty.html, campus.html
data.js: edit faculty photos, students and subjects here


FLOOR NAVIGATION DEMO
---------------------
- Ground Floor = 0, First = 1, Second = 2, Third = 3, Fourth = 4.
- CSE is set to Third Floor (3); ECE is set to Second Floor (2), using the coordinates already in campus-map.js.
- Each floor change is currently estimated as 15 metres. The cumulative model is 0, 15, 30, 45, 60 metres from Ground Floor.
- Change CAMPUS.floorStepMeters in campus-map.js after measuring the real stair route.
- The user must select the current floor. GPS latitude/longitude alone cannot identify the floor indoors.
- The floor distance is added to the existing horizontal route estimate; it is a demonstration model, not a surveyed indoor map.
