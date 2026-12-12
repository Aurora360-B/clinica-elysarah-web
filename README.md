# Elysarah · Citas Médicas — sitio web (versión 2.0)

Prototipo web del sistema de gestión de citas médicas **Elysarah**, desarrollado en el curso
*Electiva I - Diseño de aplicaciones web I* (Corporación Universitaria Iberoamericana).

**Sitio publicado:** https://aurora360-b.github.io/clinica-elysarah-web/

## Usuarios de demostración

| Rol | Usuario | Contraseña |
|---|---|---|
| Administrador | `admin` | `Admin2026*` |
| Recepción | `recepcion` | `Elysarah2026*` |
| Médico | `laura.gomez` | `Elysarah2026*` |

## Novedades de la versión 2.0 (sprint 3)

- Identidad visual de Elysarah: logo y paleta de colores.
- Inicio de sesión con roles: cada rol ve solo su información.
- Agendamiento con validaciones: fecha, días hábiles, horario de 8:00 a 12:00 y de 14:00 a 16:00, y cruces de médico, consultorio y paciente.
- Consultorio asignado a cada médico en dos sedes (Norte y Sur).
- Historial por paciente y registro de la atención con catálogo de diagnósticos CIE-10.
- Cancelar y atender citas; una cita solo se atiende desde su fecha.
- Búsqueda de pacientes y validación de documento repetido y teléfono.
- Indicadores calculados a partir de las citas.
- Los datos se conservan en el navegador (localStorage).

## Tecnologías

HTML5, CSS3 y JavaScript (sin librerías). Publicado con GitHub Pages.

## Estructura

```
index.html   Estructura de las pantallas
styles.css   Estilos
app.js       Lógica: sesión, reglas de agendamiento, datos y pantallas
img/         Logo e ícono
```

La versión completa con Java (Spring Boot) y MySQL está en
https://github.com/Aurora360-B/Proyecto-de-Software/tree/Implementacion_Fase3

Los datos de pacientes son ficticios.
