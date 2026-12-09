using Domain;
using Microsoft.AspNetCore.Mvc;
using Service;

namespace API.Controllers;

[ApiController]
[Route("objects")]
public class ObjectsController(IObjectService objects) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<MapObject>>> Get(CancellationToken cancellationToken)
    {
        return Ok(await objects.GetAllAsync(cancellationToken));
    }

    [HttpPost]
    public async Task<ActionResult<IReadOnlyList<MapObject>>> Save(List<MapObject> mapObjects, CancellationToken cancellationToken)
    {
        return Ok(await objects.SaveAsync(mapObjects, cancellationToken));
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult<IReadOnlyList<MapObject>>> Delete(string id, CancellationToken cancellationToken)
    {
        return Ok(await objects.DeleteAsync(id, cancellationToken));
    }
}
