using ECommerce_Platform_NET.Models;
using Microsoft.EntityFrameworkCore;
namespace ECommerce_Platform_NET.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }
        public DbSet<Category> Categories { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            //base.OnModelCreating(modelBuilder); // Call the base method to ensure any default configurations are applied
            modelBuilder.Entity<Category>().HasData(
                new Category { Id_Category = 1, Name = "Electronics" },
                new Category { Id_Category = 2, Name = "Clothing" },
                new Category { Id_Category = 3, Name = "Books" }
            );
        }
    }
}
