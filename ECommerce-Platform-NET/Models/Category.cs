using System.ComponentModel.DataAnnotations;

namespace ECommerce_Platform_NET.Models
{
    public class Category
    {
        [Key]
        public int Id_Category { get; set; }
        public string Name { get; set; } = string.Empty;
    }
}
