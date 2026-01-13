using AppService.Asistencias;
using Dtos.Asistencias;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.JsonPatch;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class AsistenciasController : ControllerBase
    {
        private readonly IAsistenciaAppService _appService;

        public AsistenciasController(IAsistenciaAppService appService)
        {
            _appService = appService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _appService.GetAllAsistenciasAsync();
            return Ok(result);
        }

        [HttpGet("sesion/{sesionId}")]
        public async Task<IActionResult> GetBySesion(int sesionId)
        {
            var result = await _appService.GetAsistenciasBySesionAsync(sesionId);
            return Ok(result);
        }

        [HttpGet("alumno/{alumnoId}")]
        public async Task<IActionResult> GetByAlumno(int alumnoId)
        {
            var result = await _appService.GetAsistenciasByAlumnoAsync(alumnoId);
            return Ok(result);
        }

        [HttpGet("curso/{cursoId}")]
        public async Task<IActionResult> GetByCurso(int cursoId)
        {
            var result = await _appService.GetAsistenciasByCursoAsync(cursoId);
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _appService.GetAsistenciaAsync(id);
            return Ok(result);
        }

        [HttpPost]
        [Authorize(Roles = "Admin, Mentor")]
        public async Task<IActionResult> Create(AsistenciaCreateDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var created = await _appService.CreateAsistenciaAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpPost("bulk")]
        [Authorize(Roles = "Admin, Mentor")]
        public async Task<IActionResult> CreateBulk(AsistenciaBulkCreateDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await _appService.CreateAsistenciasBulkAsync(dto);
            return Ok(result);
        }

        [HttpPatch("{id}")]
        [Authorize(Roles = "Admin, Mentor")]
        public async Task<IActionResult> Patch(int id, [FromBody] JsonPatchDocument<AsistenciaPatchDto> patchDoc)
        {
            if (patchDoc == null)
                return BadRequest("El documento de parche es nulo.");

            var updated = await _appService.PatchAsistenciaAsync(id, patchDoc);
            return Ok(updated);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin, Mentor")]
        public async Task<IActionResult> Delete(int id)
        {
            await _appService.DeleteAsistenciaAsync(id);
            return NoContent();
        }
    }
}
