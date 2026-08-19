#!/usr/bin/env bash
# Fase 0 — Scaffolding del backend .NET 9 (ejecutar desde la raíz del repo)
# Funciona en Git Bash / WSL / Linux / macOS. Requiere .NET 9 SDK.
set -euo pipefail

mkdir -p backend && cd backend
dotnet new sln -n JobTracker

MOD=src/Modules/Jobs

# --- Proyectos ---
dotnet new webapi   -n JobTracker.Api                              -o src/JobTracker.Api
dotnet new classlib -n JobTracker.Common                           -o src/JobTracker.Common
dotnet new classlib -n JobTracker.Modules.Jobs.Domain              -o $MOD/JobTracker.Modules.Jobs.Domain
dotnet new classlib -n JobTracker.Modules.Jobs.Application         -o $MOD/JobTracker.Modules.Jobs.Application
dotnet new classlib -n JobTracker.Modules.Jobs.Infrastructure      -o $MOD/JobTracker.Modules.Jobs.Infrastructure
dotnet new classlib -n JobTracker.Modules.Jobs.IntegrationEvents   -o $MOD/JobTracker.Modules.Jobs.IntegrationEvents
dotnet new classlib -n JobTracker.Modules.Jobs.Presentation        -o $MOD/JobTracker.Modules.Jobs.Presentation
dotnet new classlib -n JobTracker.Modules.Billing                  -o src/Modules/Billing/JobTracker.Modules.Billing

dotnet new xunit -n JobTracker.Modules.Jobs.Domain.UnitTests       -o tests/JobTracker.Modules.Jobs.Domain.UnitTests
dotnet new xunit -n JobTracker.Modules.Jobs.Application.UnitTests  -o tests/JobTracker.Modules.Jobs.Application.UnitTests
dotnet new xunit -n JobTracker.ArchitectureTests                   -o tests/JobTracker.ArchitectureTests

find . -name "*.csproj" | xargs -I{} dotnet sln add {}

# --- Referencias (dirección de dependencias: Domain <- Application <- Infrastructure) ---
D=$MOD/JobTracker.Modules.Jobs.Domain
A=$MOD/JobTracker.Modules.Jobs.Application
I=$MOD/JobTracker.Modules.Jobs.Infrastructure
IE=$MOD/JobTracker.Modules.Jobs.IntegrationEvents
P=$MOD/JobTracker.Modules.Jobs.Presentation

dotnet add $D  reference src/JobTracker.Common
dotnet add $A  reference $D
dotnet add $I  reference $A $IE
dotnet add $P  reference $A
dotnet add src/Modules/Billing/JobTracker.Modules.Billing reference $IE src/JobTracker.Common
dotnet add src/JobTracker.Api reference $P $I src/Modules/Billing/JobTracker.Modules.Billing

dotnet add tests/JobTracker.Modules.Jobs.Domain.UnitTests      reference $D
dotnet add tests/JobTracker.Modules.Jobs.Application.UnitTests reference $A
dotnet add tests/JobTracker.ArchitectureTests                  reference src/JobTracker.Api

# --- Paquetes ---
dotnet add src/JobTracker.Common package MediatR.Contracts
dotnet add $A package MediatR
dotnet add $A package FluentValidation.DependencyInjectionExtensions
dotnet add $I package Microsoft.EntityFrameworkCore
dotnet add $I package Npgsql.EntityFrameworkCore.PostgreSQL
dotnet add $I package EFCore.NamingConventions
dotnet add $I package Hangfire.AspNetCore
dotnet add $I package Hangfire.PostgreSql
dotnet add src/JobTracker.Api package Hangfire.AspNetCore

for T in tests/JobTracker.Modules.Jobs.Domain.UnitTests tests/JobTracker.Modules.Jobs.Application.UnitTests; do
  dotnet add $T package Moq
  dotnet add $T package FluentAssertions --version 7.0.0
done
dotnet add tests/JobTracker.ArchitectureTests package NetArchTest.Rules
dotnet add tests/JobTracker.ArchitectureTests package FluentAssertions --version 7.0.0

# --- Limpieza de Class1.cs generados ---
find src tests -name "Class1.cs" -delete

dotnet build
echo "✅ Backend scaffold listo y compilando"
