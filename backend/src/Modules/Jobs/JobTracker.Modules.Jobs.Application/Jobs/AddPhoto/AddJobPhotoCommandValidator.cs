using FluentValidation;

namespace JobTracker.Modules.Jobs.Application.Jobs.AddPhoto;

internal sealed class AddJobPhotoCommandValidator : AbstractValidator<AddJobPhotoCommand>
{
    public AddJobPhotoCommandValidator()
    {
        RuleFor(command => command.JobId).NotEmpty();
        RuleFor(command => command.Url).NotEmpty().MaximumLength(500);
        RuleFor(command => command.Caption).MaximumLength(500);
    }
}
