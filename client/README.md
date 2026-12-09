# Map

React client for drawing polygons and placing markers. Saved shapes and markers are stored by the Exercise API in MongoDB.

## Run

The API has to be running at `http://localhost:5237` before the map can load or save anything. That API is a separate project.

In this folder:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Copy `.env.example` to `.env` if that file is not already there. The client reads the API address from it:

```
VITE_API_BASE_URL=http://localhost:5237
```

## Markers

**Add** starts placement. The next click on the map drops a standard pin.

**Save** asks for a name. **Custom mark** is optional: a PNG, JPEG, WEBP, or GIF under 512 KB replaces the pin. Leaving it empty keeps the standard marker.

**Delete** removes the selected marker from the map, the Map Data table, and the database. A pin that has not been saved only leaves the map.

## Polygons

**Add** starts drawing. Click the map to add corners, then click the first corner again to close the shape. **Save** stores it under a name. **Delete** removes a saved polygon from the map, the table, and the database.

## Map Data

The table lists each saved polygon and marker with **Object**, **Lat**, and **Lon**. It refreshes from the list the API returns after every save and delete. Clicking a row moves the map to that item. The × on a row deletes it.

Day and Night sit on the map and switch the tile appearance. The map also follows the local hour unless one of those is locked.

## API

| Action | Polygons | Objects |
| --- | --- | --- |
| Read | `GET /polygons` | `GET /objects` |
| Save | `POST /polygons` | `POST /objects` |
| Delete | `DELETE /polygons/{id}` | `DELETE /objects/{id}` |

Save and delete return the updated collection. Polygons and markers are stored as GeoJSON.

## Layout

- `src/Modules/Home` — map, polygon tools, marker tools, and the Map Data table
- `src/Api` — Axios client and the polygon and object calls
- `src/Dictionary` — UI copy
- `src/Style` — shared styles

## Scripts

```bash
npm run dev      # http://localhost:3000
npm run build
npm run lint
npm run preview
```
