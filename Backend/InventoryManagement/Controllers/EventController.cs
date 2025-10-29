using InventoryManagement.Interfaces;
using InventoryManagement.Interfaces.Managers;
using InventoryManagement.Interfaces.Repositories;
using InventoryManagement.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using InventoryManagement.EF; // Added for ApplicationDbContext
using Microsoft.EntityFrameworkCore; // Added for ToListAsync
using System.Text;

namespace InventoryManagement.Controllers
{
    [ApiController]
    [Route("api/events")]
    [Authorize]
    public class EventController : ControllerBase
    {
        private readonly ILogger<ProductController> _logger;
        private readonly IEventRepository _eventRepository;
        private readonly ApplicationDbContext _context; // Added for ApplicationDbContext

        public EventController(ILogger<ProductController> logger, IEventRepository eventRepository, ApplicationDbContext context)
        {
            _eventRepository = eventRepository;
            _context = context; // Initialize ApplicationDbContext
        }

        [HttpGet]
        public async Task<IActionResult> GetEvents()
        {
            try
            {
                var evts = _eventRepository.GetAllAsync().Result;
                return Ok(evts.Where(t => t.IsActive == true));
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpPost]
        public async Task<IActionResult> AddEvent(Event eventRequest)
        {
            try
            {
                eventRequest.IsActive = true;
                await _eventRepository.AddAsync(eventRequest);

                return CreatedAtAction(
                    nameof(GetEventById),
                    new { id = eventRequest.Id },
                    eventRequest
                );
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Event>> GetEventById(int id)
        {
            try
            {
                var ev = await _eventRepository.GetByIdAsync(id);
                return ev is null ? NotFound() : Ok(ev);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteEvent(int id)
        {
            try
            {
                var existing = await _eventRepository.GetByIdAsync(id);
                if (existing == null)
                    return NotFound(new { Message = $"Event with ID {id} not found." });

                existing.IsActive = false;
                await _eventRepository.UpdateAsync(existing);

                return CreatedAtAction(
                  nameof(GetEventById),
                  new { id = existing.Id },
                  existing
              );
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        // PUT: api/events/5
        [HttpPut("{id:int}")]
        [AllowAnonymous]  // or require [Authorize]
        public async Task<IActionResult> UpdateEvent(int id, Event eventRequest)
        {
            try
            {
                // 1. Validate URL ID vs body ID
                if (id != eventRequest.Id)
                    return BadRequest("ID mismatch: URL ID must match payload ID.");

                // 2. Retrieve existing event
                var existing = await _eventRepository.GetByIdAsync(id);
                if (existing == null)
                    return NotFound($"Event with ID {id} not found.");

                // 3. Update fields
                existing.Date = eventRequest.Date;
                existing.Day = eventRequest.Day;
                existing.Location = eventRequest.Location;
                existing.EventType = eventRequest.EventType;
                existing.EventName = eventRequest.EventName;
                existing.Description = eventRequest.Description;
                existing.EventGenre = eventRequest.EventGenre;
                existing.ActivityCategory = eventRequest.ActivityCategory;
                existing.VisitorCategory = eventRequest.VisitorCategory;
                existing.Institution = eventRequest.Institution;
                existing.Footfall = eventRequest.Footfall;
                existing.IsActive = true;

                // 4. Save changes
                await _eventRepository.UpdateAsync(existing);

                // 5. Return result
                return NoContent();  // HTTP 204 – standard for successful PUT
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("event-types")]
        [AllowAnonymous]
        public async Task<IActionResult> GetEventTypes()
        {
            try
            {
                var types = await _context.EventTypes.ToListAsync();
                return Ok(types);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("activity-categories")]
        [AllowAnonymous]
        public async Task<IActionResult> GetActivityCategories()
        {
            try
            {
                var cats = await _context.ActivityCategories.ToListAsync();
                return Ok(cats);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("event-genres")]
        [AllowAnonymous]
        public async Task<IActionResult> GetEventGenres()
        {
            try
            {
                var genres = await _context.EventGenres.ToListAsync();
                return Ok(genres);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("visitor-categories")]
        [AllowAnonymous]
        public async Task<IActionResult> GetVisitorCategories()
        {
            try
            {
                var cats = await _context.VisitorCategories.ToListAsync();
                return Ok(cats);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("locations")]
        [AllowAnonymous]
        public async Task<IActionResult> GetLocations()
        {
            try
            {
                var locs = await _context.Locations.ToListAsync();
                return Ok(locs);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("view/weekly-off")]
        [AllowAnonymous]
        public async Task<IActionResult> GetWeeklyOffEvents()
        {
            try
            {
                var data = await _context.View_Events_WeeklyOff.ToListAsync();
                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("view/exhibition")]
        [AllowAnonymous]
        public async Task<IActionResult> GetExhibitionEvents()
        {
            try
            {
                var data = await _context.View_Events_Exhibition.ToListAsync();
                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("view/talk")]
        [AllowAnonymous]
        public async Task<IActionResult> GetTalkEvents()
        {
            try
            {
                var data = await _context.View_Events_Talk.ToListAsync();
                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("view/workshop")]
        [AllowAnonymous]
        public async Task<IActionResult> GetWorkshopEvents()
        {
            try
            {
                var data = await _context.View_Events_Workshop.ToListAsync();
                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("view/walk")]
        [AllowAnonymous]
        public async Task<IActionResult> GetWalkEvents()
        {
            try
            {
                var data = await _context.View_Events_Walk.ToListAsync();
                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("view/exhibition-closed")]
        [AllowAnonymous]
        public async Task<IActionResult> GetExhibitionClosedEvents()
        {
            try
            {
                var data = await _context.View_Events_ExhibitionClosed.ToListAsync();
                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("view/performance")]
        [AllowAnonymous]
        public async Task<IActionResult> GetPerformanceEvents()
        {
            try
            {
                var data = await _context.View_Events_Performance.ToListAsync();
                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("view/event")]
        [AllowAnonymous]
        public async Task<IActionResult> GetEventEvents()
        {
            try
            {
                var data = await _context.View_Events_Event.ToListAsync();
                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("view/event-private")]
        [AllowAnonymous]
        public async Task<IActionResult> GetEventPrivateEvents()
        {
            try
            {
                var data = await _context.View_Events_EventPrivate.ToListAsync();
                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("view/workshop-external")]
        [AllowAnonymous]
        public async Task<IActionResult> GetWorkshopExternalEvents()
        {
            try
            {
                var data = await _context.View_Events_WorkshopExternal.ToListAsync();
                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("view/interactive-terrain")]
        [AllowAnonymous]
        public async Task<IActionResult> GetInteractiveTerrainEvents()
        {
            try
            {
                var data = await _context.View_Events_InteractiveTerrain.ToListAsync();
                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("view/art-passage")]
        [AllowAnonymous]
        public async Task<IActionResult> GetArtPassageEvents()
        {
            try
            {
                var data = await _context.View_Events_ArtPassage.ToListAsync();
                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("view/temporary-closed")]
        [AllowAnonymous]
        public async Task<IActionResult> GetTemporaryClosedEvents()
        {
            try
            {
                var data = await _context.View_Events_TemporaryClosed.ToListAsync();
                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("view/holiday")]
        [AllowAnonymous]
        public async Task<IActionResult> GetHolidayEvents()
        {
            try
            {
                var data = await _context.View_Events_Holiday.ToListAsync();
                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("view/exhibition-event")]
        [AllowAnonymous]
        public async Task<IActionResult> GetExhibitionEventEvents()
        {
            try
            {
                var data = await _context.View_Events_ExhibitionEvent.ToListAsync();
                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("view/institutional-visit")]
        [AllowAnonymous]
        public async Task<IActionResult> GetInstitutionalVisitEvents()
        {
            try
            {
                var data = await _context.View_Events_InstitutionalVisit.ToListAsync();
                return Ok(data);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("export/{eventType}")]
        [AllowAnonymous]
        public async Task<IActionResult> ExportEventsByType(string eventType)
        {
            try
            {
                // Get event type label for filename
                var eventTypeLabel = eventType.Replace("-", " ").Replace("_", " ");
                eventTypeLabel = System.Globalization.CultureInfo.CurrentCulture.TextInfo.ToTitleCase(eventTypeLabel.ToLower());

                // Get data based on event type
                var data = eventType switch
                {
                    "weekly-off" => (await _context.View_Events_WeeklyOff.ToListAsync()).Cast<object>().ToList(),
                    "exhibition" => (await _context.View_Events_Exhibition.ToListAsync()).Cast<object>().ToList(),
                    "talk" => (await _context.View_Events_Talk.ToListAsync()).Cast<object>().ToList(),
                    "workshop" => (await _context.View_Events_Workshop.ToListAsync()).Cast<object>().ToList(),
                    "walk" => (await _context.View_Events_Walk.ToListAsync()).Cast<object>().ToList(),
                    "exhibition-closed" => (await _context.View_Events_ExhibitionClosed.ToListAsync()).Cast<object>().ToList(),
                    "performance" => (await _context.View_Events_Performance.ToListAsync()).Cast<object>().ToList(),
                    "event" => (await _context.View_Events_Event.ToListAsync()).Cast<object>().ToList(),
                    "event-private" => (await _context.View_Events_EventPrivate.ToListAsync()).Cast<object>().ToList(),
                    "workshop-external" => (await _context.View_Events_WorkshopExternal.ToListAsync()).Cast<object>().ToList(),
                    "interactive-terrain" => (await _context.View_Events_InteractiveTerrain.ToListAsync()).Cast<object>().ToList(),
                    "art-passage" => (await _context.View_Events_ArtPassage.ToListAsync()).Cast<object>().ToList(),
                    "temporary-closed" => (await _context.View_Events_TemporaryClosed.ToListAsync()).Cast<object>().ToList(),
                    "holiday" => (await _context.View_Events_Holiday.ToListAsync()).Cast<object>().ToList(),
                    "exhibition-event" => (await _context.View_Events_ExhibitionEvent.ToListAsync()).Cast<object>().ToList(),
                    "institutional-visit" => (await _context.View_Events_InstitutionalVisit.ToListAsync()).Cast<object>().ToList(),
                    _ => throw new ArgumentException($"Unknown event type: {eventType}")
                };

                if (!data.Any())
                {
                    return NotFound($"No data found for event type: {eventType}");
                }

                // Convert to CSV format
                var csv = new StringBuilder();
                
                // Add headers
                var headers = data.First().GetType().GetProperties()
                    .Select(p => p.Name)
                    .ToList();
                csv.AppendLine(string.Join(",", headers));

                // Add data rows
                foreach (var item in data)
                {
                    var values = headers.Select(header =>
                    {
                        var value = item.GetType().GetProperty(header)?.GetValue(item);
                        if (value == null) return "";
                        
                        // Handle special characters in CSV
                        var stringValue = value.ToString();
                        if (stringValue.Contains(",") || stringValue.Contains("\"") || stringValue.Contains("\n"))
                        {
                            return $"\"{stringValue.Replace("\"", "\"\"")}\"";
                        }
                        return stringValue;
                    });
                    csv.AppendLine(string.Join(",", values));
                }

                // Return CSV file
                var fileName = $"{eventTypeLabel}_Events_{DateTime.Now:yyyyMMdd}.csv";
                var bytes = Encoding.UTF8.GetBytes(csv.ToString());
                
                return File(bytes, "text/csv", fileName);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }
    }
}
