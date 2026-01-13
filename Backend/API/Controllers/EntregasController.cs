using AppService.Entregas;
using Dtos.Entregas;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.JsonPatch;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class EntregasController : ControllerBase
    {
        private readonly IEntregaAppService _appService;

        public EntregasController(IEntregaAppService appService)
        {
            _appService = appService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _appService.GetAllEntregasAsync();
            return Ok(result);
        }

        [HttpGet("actividad/{actividadId}")]
        public async Task<IActionResult> GetByActividad(int actividadId)
        {
            var result = await _appService.GetEntregasByActividadAsync(actividadId);
            return Ok(result);
        }

        [HttpGet("alumno/{alumnoId}")]
        public async Task<IActionResult> GetByAlumno(int alumnoId)
        {
            var result = await _appService.GetEntregasByAlumnoAsync(alumnoId);
            return Ok(result);
        }

        [HttpGet("curso/{cursoId}")]
        public async Task<IActionResult> GetByCurso(int cursoId)
        {
            var result = await _appService.GetEntregasByCursoAsync(cursoId);
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _appService.GetEntregaAsync(id);
            return Ok(result);
        }

        [HttpPost]
        [Authorize(Roles = "Admin, Mentor")]
        public async Task<IActionResult> Create(EntregaCreateDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var created = await _appService.CreateEntregaAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpPatch("{id}")]
        [Authorize(Roles = "Admin, Mentor")]
        public async Task<IActionResult> Patch(int id, [FromBody] JsonPatchDocument<EntregaPatchDto> patchDoc)
        {
            if (patchDoc == null)
                return BadRequest("El documento de parche es nulo.");

            var updated = await _appService.PatchEntregaAsync(id, patchDoc);
            return Ok(updated);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin, Mentor")]
        public async Task<IActionResult> Delete(int id)
        {
            await _appService.DeleteEntregaAsync(id);
            return NoContent();
        }
    }
}
