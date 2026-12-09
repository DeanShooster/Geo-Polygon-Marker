using Domain;
using Microsoft.AspNetCore.Mvc;
using Service;

namespace API.Controllers;

[ApiController]
[Route("polygons")]
public class PolygonsController(IPolygonService polygons) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<MapPolygon>>> Get(CancellationToken cancellationToken)
    {
        return Ok(await polygons.GetAllAsync(cancellationToken));
    }

    [HttpPost]
    public async Task<ActionResult<IReadOnlyList<MapPolygon>>> Save(MapPolygon polygon, CancellationToken cancellationToken)
    {
        return Ok(await polygons.SaveAsync(polygon, cancellationToken));
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult<IReadOnlyList<MapPolygon>>> Delete(string id, CancellationToken cancellationToken)
    {
        return Ok(await polygons.DeleteAsync(id, cancellationToken));
    }

    [HttpDelete]
    public async Task<ActionResult<IReadOnlyList<MapPolygon>>> DeleteAll(CancellationToken cancellationToken)
    {
        return Ok(await polygons.DeleteAllAsync(cancellationToken));
    }
}
