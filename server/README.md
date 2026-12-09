# Exercise API

ASP.NET API for the map. It stores polygons and markers as GeoJSON in MongoDB and returns the updated collection after each save and delete.

The client is a separate app. It calls this API at `http://localhost:5237`.

## Run

From this folder:

```bash
dotnet user-secrets set "Mongo:ConnectionString" "<your MongoDB connection string>" --project API
dotnet run --project API --launch-profile http
```

The http profile runs in Development, which is what loads user secrets. The database name is `Exercise`, set in `API/appsettings.json`. Development also allows the client origin `http://localhost:3000`.

Swagger is at `http://localhost:5237/swagger`.

## API

| Action | Polygons | Objects |
| --- | --- | --- |
| Read | `GET /polygons` | `GET /objects` |
| Save | `POST /polygons` | `POST /objects` |
| Delete one | `DELETE /polygons/{id}` | `DELETE /objects/{id}` |
| Delete all polygons | `DELETE /polygons` | |

A polygon body is a name plus coordinates. An object body is a list of markers. Each marker has a name, a latitude, a longitude, and either the standard symbol `marker` or a custom image. The image is a PNG, JPEG, WEBP, or GIF data URL under 512 KB.

Documents are GeoJSON features. A marker geometry is a `Point`. A polygon geometry is a `Polygon`. The name, symbol, and image are stored in `properties`.

## Layout

- `API` — HTTP controllers and startup
- `Service/Polygons`, `Service/Objects` — validation and the use cases, each with its interface
- `Domain/Polygons`, `Domain/Objects` — the models and repository interfaces
- `Data/Polygons`, `Data/Objects` — MongoDB repositories and GeoJSON documents

`dotnet build API.slnx` builds the solution.
