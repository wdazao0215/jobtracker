namespace JobTracker.Common;
public sealed record Error (string Code, string Message)
{
    public static readonly Error None = new Error(string.Empty, string.Empty);
    public string Code { get; } = Code;
    public string Message { get; } = Message;
}