using Domain.Entities.Users;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Domain.Entities.Business
{
    public class DailyActivity
    {
        [Key]
        public Guid ActivityId { get; set; }
        [Required]
        public Guid EmployeeId { get; set; }
        [Required]
        public DateTime WorkDate { get; set; }
        [Required]
        public DateTime FilledDate { get; set; } = DateTime.Now;
        [Range(0, 24)]
        public decimal HoursWorked { get; set; }
        [Required]
        public string Summary { get; set; }
        public bool IsReviewed { get; set; } = false;

        [ForeignKey("EmployeeId")]
        public Employee Employee { get; set; }
    }
}
