# Exercise

A map for drawing polygons and placing markers. The React client talks to an ASP.NET API, and the API stores both as GeoJSON in MongoDB.

```
Exercise
├── client    React app on http://localhost:3000
└── server    API on http://localhost:5237
```

## Run both

1. Set the server connection string and start the API. See [server/README.md](server/README.md).
2. Start the client. See [client/README.md](client/README.md).

## Push this folder

This directory is the combined project. `client` and `server` each have their own `.gitignore` and README, so either one can be pushed as its own repository instead.

Initialize git in only one of these places:

- `Exercise` to push the client and server together
- `client` to push the client alone
- `server` to push the server alone

A `.git` folder in more than one of them makes the inner project a nested repository, and the outer push will not include its files.
