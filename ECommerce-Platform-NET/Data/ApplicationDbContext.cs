using ECommerce_Platform_NET.Models;
using Microsoft.EntityFrameworkCore;
namespace ECommerce_Platform_NET.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }
        public DbSet<Category> Categories { get; set; }
    }
}
