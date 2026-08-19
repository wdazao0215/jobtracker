using JobTracker.Common;

namespace JobTracker.Modules.Jobs.Domain;

public static class JobErrors
{
    public static readonly Error TitleRequired = new Error("Job.TitleRequired", "The title of the job is required.");
    public static readonly Error DescriptionRequired = new Error("Job.DescriptionRequired", "The description of the job is required.");
    public static readonly Error ScheduledDateInPast = new Error("Job.ScheduledDateInPast", "A job cannot be scheduled in the past.");
    public static readonly Error NotDraft = new Error("Job.NotDraft", "Only draft jobs can be scheduled.");
    public static readonly Error NotScheduled = new Error("Job.NotScheduled", "Only scheduled jobs can be started.");
    public static readonly Error NotInProgress = new Error("Job.NotInProgress", "Only jobs in progress can be completed.");
    public static readonly Error AlreadyTerminal = new Error("Job.AlreadyTerminal", "A completed or cancelled job cannot change state.");
    public static readonly Error CancellationReasonRequired = new Error("Job.CancellationReasonRequired", "The reason for cancellation is required.");
    public static readonly Error NotFound = new Error("Job.NotFound", "The job was not found.");

}
