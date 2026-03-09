# Locally

Plataforma de comercio local inteligente

## AgentAuto Simulation Service

`AgentAuto-link-wine/locally_simulation` incluye un servicio opcional en Python que simula actividad realista en la API de Spring Boot usando agentes LangChain.

### Ejecución rápida

1. Crear entorno virtual y dependencias:
   ```
   cd AgentAuto-link-wine/locally_simulation
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   ```
2. Configurar variables (puedes usar un archivo `.env` en `AgentAuto-link-wine/locally_simulation`):
   - `LOCALLY_API_BASE_URL` (puede ser solo el host `http://localhost:8080`; el simulador añadirá `/api` si falta)
   - `OPENAI_API_KEY` (opcional, activa razonamiento avanzado con `gpt-4o-mini`)
   - `LOCALLY_DEFAULT_PASSWORD` (contraseña para usuarios simulados)
3. Ejecutar el simulador:
   ```
   python -m locally_simulation.main --preset testing
   ```

El orquestador registrará usuarios, negocios e inventarios contra la API real y luego generará compras/aprobaciones siguiendo los flujos definidos en `AI_SIMULATION_TEST_SPECS.md`.