export const Dictionary = {
  General: {
    Add: 'Add',
    Delete: 'Delete',
    Save: 'Save',
  },
  Map: {
    Title: 'Map',
    Appearance: 'Map appearance',
    Day: 'Day',
    Night: 'Night',
  },
  Polygon: {
    Title: 'Polygon',
    Name: 'Polygon {n}',
    Drawing: 'Drawing: {count} point{suffix}. Click the first point to close.',
    Hint: 'Add starts drawing. Click the first point again to close the polygon.',
    NameTitle: 'Polygon name',
    NamePrompt: 'Choose the name of the polygon.',
    NameLabel: 'Name',
  },
  Objects: {
    Title: 'Objects',
    Name: 'Object {n}',
    Placing: 'Click the map to place the object.',
    Hint: 'Add starts placing. Click the map to add an object.',
    NameTitle: 'Object name',
    NamePrompt: 'Choose the name of the object.',
    Mark: 'Custom mark',
    MarkHint: 'Optional. Upload an image to use as the marker.',
    MarkInvalid: 'Use a PNG, JPEG, WEBP, or GIF under 512 KB.',
  },
  MapData: {
    Title: 'Map Data',
    Loading: 'Loading saved data…',
    Object: 'Object',
    Lat: 'Lat',
    Lon: 'Lon',
    Delete: 'Delete {name}',
  },
  Error: {
    General: {
      UnknownError: 'An Unknown Error Occurred',
      Unreachable: 'Cannot reach the API. Start it on port 5237.',
    },
    Polygon: {
      Save: 'Could not save the polygon.',
      Delete: 'Could not delete the polygon.',
    },
    Objects: {
      Save: 'Could not save the objects.',
      Delete: 'Could not delete the object.',
    },
    MapData: {
      Load: 'Could not load saved map data.',
    },
  },
} as const
