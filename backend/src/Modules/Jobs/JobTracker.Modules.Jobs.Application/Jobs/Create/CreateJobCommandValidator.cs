using FluentValidation;

namespace JobTracker.Modules.Jobs.Application.Jobs.Create;

internal sealed class CreateJobCommandValidator : AbstractValidator<CreateJobCommand>
{
    public CreateJobCommandValidator()
    {
        RuleFor(c => c.Title).NotEmpty().MaximumLength(200);
        RuleFor(c => c.Description).NotEmpty().MaximumLength(2000);

        RuleFor(c => c.Street).NotEmpty().MaximumLength(200);
        RuleFor(c => c.City).NotEmpty().MaximumLength(100);
        RuleFor(c => c.State).NotEmpty().MaximumLength(50);
        RuleFor(c => c.ZipCode).NotEmpty().MaximumLength(20);

        RuleFor(c => c.Latitude).InclusiveBetween(-90, 90);
        RuleFor(c => c.Longitude).InclusiveBetween(-180, 180);

        RuleFor(c => c.CustomerId).NotEmpty();
        RuleFor(c => c.OrganizationId).NotEmpty();
    }
}
