using InventoryManagement.Models;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagement.EF
{
 
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> opts)
            : base(opts) { }

        public DbSet<Event> Events { get; set; }  // your model class
        public DbSet<EventType> EventTypes { get; set; }
        public DbSet<ActivityCategory> ActivityCategories { get; set; }
        public DbSet<EventGenre> EventGenres { get; set; }
        public DbSet<VisitorCategory> VisitorCategories { get; set; }
        public DbSet<Location> Locations { get; set; }
        public DbSet<WeeklyOffEvent> View_Events_WeeklyOff { get; set; }
        public DbSet<ExhibitionEvent> View_Events_Exhibition { get; set; }
        public DbSet<TalkEvent> View_Events_Talk { get; set; }
        public DbSet<WorkshopEvent> View_Events_Workshop { get; set; }
        public DbSet<WalkEvent> View_Events_Walk { get; set; }
        public DbSet<ExhibitionClosedEvent> View_Events_ExhibitionClosed { get; set; }
        public DbSet<PerformanceEvent> View_Events_Performance { get; set; }
        public DbSet<EventViewEvent> View_Events_Event { get; set; }
        public DbSet<EventPrivateEvent> View_Events_EventPrivate { get; set; }
        public DbSet<WorkshopExternalEvent> View_Events_WorkshopExternal { get; set; }
        public DbSet<InteractiveTerrainEvent> View_Events_InteractiveTerrain { get; set; }
        public DbSet<ArtPassageEvent> View_Events_ArtPassage { get; set; }
        public DbSet<TemporaryClosedEvent> View_Events_TemporaryClosed { get; set; }
        public DbSet<HolidayEvent> View_Events_Holiday { get; set; }
        public DbSet<ExhibitionEventEvent> View_Events_ExhibitionEvent { get; set; }
        public DbSet<InstitutionalVisitEvent> View_Events_InstitutionalVisit { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            modelBuilder.Entity<WeeklyOffEvent>().HasNoKey().ToView("View_Events_WeeklyOff");
            modelBuilder.Entity<ExhibitionEvent>().HasNoKey().ToView("View_Events_Exhibition");
            modelBuilder.Entity<TalkEvent>().HasNoKey().ToView("View_Events_Talk");
            modelBuilder.Entity<WorkshopEvent>().HasNoKey().ToView("View_Events_Workshop");
            modelBuilder.Entity<WalkEvent>().HasNoKey().ToView("View_Events_Walk");
            modelBuilder.Entity<ExhibitionClosedEvent>().HasNoKey().ToView("View_Events_ExhibitionClosed");
            modelBuilder.Entity<PerformanceEvent>().HasNoKey().ToView("View_Events_Performance");
            modelBuilder.Entity<EventViewEvent>().HasNoKey().ToView("View_Events_Event");
            modelBuilder.Entity<EventPrivateEvent>().HasNoKey().ToView("View_Events_EventPrivate");
            modelBuilder.Entity<WorkshopExternalEvent>().HasNoKey().ToView("View_Events_WorkshopExternal");
            modelBuilder.Entity<InteractiveTerrainEvent>().HasNoKey().ToView("View_Events_InteractiveTerrain");
            modelBuilder.Entity<ArtPassageEvent>().HasNoKey().ToView("View_Events_ArtPassage");
            modelBuilder.Entity<TemporaryClosedEvent>().HasNoKey().ToView("View_Events_TemporaryClosed");
            modelBuilder.Entity<HolidayEvent>().HasNoKey().ToView("View_Events_Holiday");
            modelBuilder.Entity<ExhibitionEventEvent>().HasNoKey().ToView("View_Events_ExhibitionEvent");
            modelBuilder.Entity<InstitutionalVisitEvent>().HasNoKey().ToView("View_Events_InstitutionalVisit");
        }
    }
}
