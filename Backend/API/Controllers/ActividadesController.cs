using AppService.Actividades;
using Dtos.Actividades;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.JsonPatch;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ActividadesController : ControllerBase
    {
        private readonly IActividadAppService _appService;

        public ActividadesController(IActividadAppService appService)
        {
            _appService = appService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _appService.GetAllActividadesAsync();
            return Ok(result);
        }

        [HttpGet("curso/{cursoId}")]
        public async Task<IActionResult> GetByCurso(int cursoId)
        {
            var result = await _appService.GetActividadesByCursoAsync(cursoId);
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _appService.GetActividadAsync(id);
            return Ok(result);
        }

        [HttpPost]
        [Authorize(Roles = "Admin, Mentor")]
        public async Task<IActionResult> Create(ActividadCreateDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var created = await _appService.CreateActividadAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpPatch("{id}")]
        [Authorize(Roles = "Admin, Mentor")]
        public async Task<IActionResult> Patch(int id, [FromBody] JsonPatchDocument<ActividadPatchDto> patchDoc)
        {
            if (patchDoc == null)
                return BadRequest("El documento de parche es nulo.");

            var updated = await _appService.PatchActividadAsync(id, patchDoc);
            return Ok(updated);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin, Mentor")]
        public async Task<IActionResult> Delete(int id)
        {
            await _appService.DeleteActividadAsync(id);
            return NoContent();
        }
    }
}
