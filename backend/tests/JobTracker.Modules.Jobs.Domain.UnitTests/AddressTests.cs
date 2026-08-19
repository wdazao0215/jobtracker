using FluentAssertions;
using JobTracker.Modules.Jobs.Domain;

namespace JobTracker.Modules.Jobs.Domain.UnitTests;

public class AddressTests
{
    private static Address CreateAddress(string street = "1 Main St", double latitude = 30.26) => 
        Address.Create(street, "Austin", "TX", "78701", latitude, -97.74).Value;

    [Fact]
    public void Equals_Should_ReturnTrue_When_AllValuesMatch()
    {
        // Arrange
        var first = CreateAddress();
        var second = CreateAddress();

        // Act
        var areEqual = first.Equals(second);

        // Assert
        areEqual.Should().BeTrue();
    }

    [Fact]
    public void EqualityOperator_Should_ReturnTrue_When_AllValuesMatch()
    {
        // Arrange
        var first = CreateAddress();
        var second = CreateAddress();

        // Act
        var areEqual = first == second;

        // Assert
        areEqual.Should().BeTrue();
    }

    [Fact]
    public void Equals_Should_ReturnFalse_When_StreetDiffers()
    {
        // Arrange
        var first = CreateAddress("1 Main St");
        var second = CreateAddress("2 Main St");

        // Act
        var areEqual = first.Equals(second);

        // Assert
        areEqual.Should().BeFalse();
    }

    [Fact]
    public void HashCode_Should_BeEqual_When_AllValuesMatch()
    {
        // Arrange
        var first = CreateAddress();
        var second = CreateAddress();

        // Act
        var firstHashCode = first.GetHashCode();
        var secondHashCode = second.GetHashCode();

        // Assert
        firstHashCode.Should().Be(secondHashCode);
    }

    [Fact]
    public void Create_Should_ReturnFailure_When_StreetIsEmpty()
    {
        // Act
        var result = Address.Create("", "Austin", "TX", "78701", 30.26, -97.74);

        // Assert
        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(AddressErrors.StreetRequired);
    }

    [Fact]
    public void Create_Should_ReturnFailure_When_LatitudeIsInvalid()
    {
        // Act
        var result = Address.Create("1 Main St", "Austin", "TX", "78701", 999, -97.74);

        // Assert
        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(AddressErrors.LatitudeOutOfRange);
    }
}
