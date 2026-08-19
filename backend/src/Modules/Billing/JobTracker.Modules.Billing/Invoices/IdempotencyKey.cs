using System.Security.Cryptography;
using System.Text;

namespace JobTracker.Modules.Billing.Invoices;

internal static class IdempotencyKey
{
    public static string For(Guid jobId, DateTime completedAt)
    {
        var raw = $"{jobId:D}:{completedAt.ToUniversalTime():O}";
        var hash = SHA256.HashData(Encoding.UTF8.GetBytes(raw));

        return Convert.ToHexString(hash);
    }
}
