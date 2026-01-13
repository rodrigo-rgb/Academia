using AppService.Inscripciones;
using Dtos.Inscripciones;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class InscripcionesController : ControllerBase
    {
        private readonly IInscripcionAppService _appService;

        public InscripcionesController(IInscripcionAppService appService)
        {
            _appService = appService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _appService.GetAllInscripcionesAsync();
            return Ok(result);
        }

        [HttpGet("curso/{cursoId}")]
        public async Task<IActionResult> GetByCurso(int cursoId)
        {
            var result = await _appService.GetInscripcionesByCursoAsync(cursoId);
            return Ok(result);
        }

        [HttpGet("alumno/{alumnoId}")]
        public async Task<IActionResult> GetByAlumno(int alumnoId)
        {
            var result = await _appService.GetInscripcionesByAlumnoAsync(alumnoId);
            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _appService.GetInscripcionAsync(id);
            return Ok(result);
        }

        [HttpPost]
        [Authorize(Roles = "Admin, Mentor")]
        public async Task<IActionResult> Create(InscripcionCreateDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var created = await _appService.CreateInscripcionAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin, Mentor")]
        public async Task<IActionResult> Delete(int id)
        {
            await _appService.DeleteInscripcionAsync(id);
            return NoContent();
        }
    }
}
