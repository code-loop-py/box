# Feature: Inicio del portal atleta y solicitudes de plan

**Feature ID:** F9  
**Ruta:** `/inicio`  
**Actores:** `ATHLETE`, `COACH`  
**Depende de:** F1, F2, F4, F8 y `box-core` `plans` / `plan-requests`

---

## 1. Objetivo y alcance

Crear el inicio del portal del atleta con bienvenida, estado de membresía y catálogo vigente de planes/promociones. Desde una tarjeta, el usuario puede abrir un modal y enviar una solicitud de adquisición. La API persiste la solicitud con estado `PENDING`; no se cobra ni se crea una membresía automáticamente.

Incluye catálogo de planes activos, detalle de promoción, envío idempotente y visualización del estado pendiente. El seguimiento, aprobación/rechazo administrativa, pago online y creación de la membresía quedan fuera de alcance.

## 2. Reglas de negocio

- `/inicio` está disponible para `ATHLETE` y `COACH`. El panel administrativo en `/` se conserva para `ADMIN`; los demás roles que abran `/` se redirigen a `/inicio`.
- El catálogo se obtiene del endpoint de planes disponibles; la API devuelve únicamente planes activos y calcula el precio y promoción vigentes según `America/Asuncion`.
- El cliente envía únicamente `plan_id`. El backend identifica al usuario desde el JWT y guarda una instantánea del nombre y precio final vigentes al crear la solicitud.
- Una solicitud nueva queda `PENDING`. No crea una membresía, no habilita reservas y no representa un pago confirmado.
- Se usa `Idempotency-Key` para evitar duplicados ante reintentos de la misma petición.
- Si el usuario ya tiene una solicitud pendiente del mismo plan, la tarjeta indica ese estado y no permite enviar otra para ese plan.
- Las solicitudes del usuario se cargan desde la API para conservar el estado al recargar la página.

## 3. Experiencia y estados

- Inicio con saludo personalizado, enlace a explorar clases, estado de membresía y catálogo de planes.
- Cada tarjeta muestra nombre, duración, beneficios y precio final. Si existe promoción activa, muestra descuento y precio base.
- «Solicitar plan» abre un modal de confirmación con el resumen del plan y explica que el equipo debe confirmar la solicitud; no se realiza un cobro.
- Al confirmar, el botón muestra estado de envío y se deshabilita. En éxito, el modal informa que la solicitud quedó pendiente y la tarjeta muestra «Solicitud pendiente».
- Errores de carga y envío se muestran con `error.code` y `request_id` cuando esté disponible; existe reintento de carga.
- El diseño es responsive y los estados de carga, error, catálogo vacío y catálogo cargado son accesibles.

## 4. Criterios de aceptación

```gherkin
Escenario: Atleta abre el inicio
  Dado un usuario ATHLETE autenticado
  Cuando abre /inicio
  Entonces ve su saludo, el estado de membresía y los planes activos

Escenario: Solicitar un plan
  Dado un plan activo disponible
  Cuando el atleta abre «Solicitar plan» y confirma en el modal
  Entonces se envía plan_id con Idempotency-Key
  Y la respuesta queda con status PENDING
  Y no se crea una membresía ni se registra un pago

Escenario: Solicitud pendiente después de recargar
  Dado un usuario con una solicitud PENDING para un plan
  Cuando vuelve a cargar /inicio
  Entonces esa tarjeta indica «Solicitud pendiente»
  Y no permite duplicar la solicitud del mismo plan

Escenario: Precio promocional
  Dado un plan con promoción activa
  Cuando se muestra la tarjeta y se solicita
  Entonces el precio mostrado es final_price
  Y el servidor guarda el precio calculado al momento de la solicitud

Escenario: Usuario sin membresía
  Dado un atleta sin membresía activa
  Cuando abre /inicio
  Entonces ve una indicación de que debe solicitar un plan
  Y sus reservas siguen sujetas a la validación de membresía existente

Escenario: Solicitud fallida
  Dado un error del servidor al enviar la solicitud
  Cuando el usuario confirma el plan
  Entonces ve un error explícito con request_id si está disponible
  Y puede reintentar sin generar una solicitud duplicada
```

## 5. Fuera de alcance

- Procesamiento o confirmación de pagos.
- Creación automática de membresías a partir de una solicitud.
- Panel administrativo para aprobar, rechazar o contactar solicitudes.
- Renovación automática o cobro online.
