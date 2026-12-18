using System.ComponentModel.DataAnnotations;

namespace ECommerce_Platform_NET.Models
{
    public class Category
    {
        [Key]
        public int Id_Category { get; set; }
        public string Name { get; set; } = string.Empty;
        public string DisplayOrder { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Note { get; set; } = string.Empty;
    }
}
