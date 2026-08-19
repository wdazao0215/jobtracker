using JobTracker.Common;

namespace JobTracker.Modules.Jobs.Domain;

public sealed class JobPhoto : Entity
{
    public string Url { get; private set; }
    public DateTime CapturedAt{ get; private set; }
    public string? Caption { get; private set; }

    internal JobPhoto(string url, DateTime capturedAt, string? caption)
    {
        Url = url;
        CapturedAt = capturedAt;
        Caption = caption;
    }

    internal static Result<JobPhoto> Create(string url, DateTime capturedAt, string? caption)
    {
        if (string.IsNullOrWhiteSpace(url))
            return Result.Failure<JobPhoto>(JobPhotoErrors.UrlRequired);

        var jobPhoto = new JobPhoto(url, capturedAt, caption);
        return Result.Success(jobPhoto); 
    }
}

public static class JobPhotoErrors
{
    public static readonly Error UrlRequired = new Error("JobPhoto.UrlRequired", "The URL of the job photo is required.");
}