// Each line defines one illustration: id, choreography and three shots.
// The first word of each shot selects a graphic primitive.
window.MOTION_GUIONES = `
freeze|compare|contrato Renta vigente|reloj Periodo de congelación|contrato Misma renta nominal
index_cap|compare|contrato Contrato vigente|escala Tope a la subida anual|contrato Renta actualizada dentro del límite
benchmark|route|barrios Contratos comparables|escala Índice por vivienda y zona|contrato Renta máxima de referencia
income_cap|compare|persona Ingresos del hogar|escala Esfuerzo máximo permitido|contrato Alquiler ligado a sus ingresos
cost_return|stack|edificio Vivienda y reformas|monedas Amortización y rentabilidad|contrato Renta mensual calculada
spain_rent|route|barrios Zona tensionada|contrato Renta del contrato anterior|escala Renta inicial sujeta a las reglas de la zona
germany_rent|stack|barrios Alquileres comparables del barrio|escala Margen sobre la renta local|contrato Tope para el nuevo contrato
france_rent|stack|escala Renta de referencia|monedas Complemento si se justifica|contrato Renta máxima con complemento limitado
netherlands_rent|stack|edificio Superficie, equipo y eficiencia|escala Puntos de calidad|contrato Renta máxima por puntuación
sweden_rent|exchange|persona Inquilinos organizados|contrato Negociación por valor de uso|persona Propietarios
berlin_rent|compare|contrato Rentas cubiertas|reloj Congelación y tabla de máximos|escala Ajuste de rentas que exceden el tope
voluntary_cap|exchange|persona Propietario se adhiere|contrato Pacto de alquiler asequible|monedas Beneficio fiscal vinculado
protected_sale|compare|edificio Vivienda protegida|escala Máximo por superficie útil|contrato Venta dentro del límite
admin_staff|route|contrato Expedientes pendientes|persona Refuerzo de equipos municipales|contrato Más expedientes resueltos
admin_parallel|exchange|barrios Municipios con menos medios|persona Equipo estatal y autonómico de apoyo|contrato Informes para el municipio
admin_standard|compare|contrato Expediente con más requisitos|escala Revisión normativa|contrato Expediente simplificado
admin_risk|route|contrato Declaración de cumplimiento|obra Inicio de la obra|escala Comprobación posterior
admin_digital|route|obra Construcción primero|edificio Obra terminada|contrato Homologación al finalizar
public_build|stack|suelo Suelo y proyecto|obra Obras durante varios años|edificio Entrega escalonada de alquiler público
ppp_build|route|suelo Parcela pública apta|contrato Concesión o derecho de superficie|obra Promoción asequible
cooperative|exchange|suelo Suelo cedido|persona Socios promotores|edificio Viviendas a precio de coste
land_ready|stack|suelo Terreno pendiente de urbanizar|red Calles, agua y electricidad|suelo Solar preparado para construir
upzone|stack|red Estación y entorno|edificio Más plantas permitidas|barrios Capacidad adicional en el ámbito
infill|route|suelo Parcela rústica o de servicios|escala Cumple criterios de aptitud|suelo Uso residencial habilitado
industrial|stack|obra Fábrica de componentes|red Traslado de módulos|edificio Montaje en la promoción
training|route|persona Aprendizaje práctico|contrato Acreditación del oficio|obra Incorporación a las obras
building_code|compare|edificio Materiales y exigencias técnicas|escala Revisión de especificaciones|monedas Menor coste técnico potencial
rural_land|route|suelo Suelo no urbano apto|contrato Autorización caso por caso|edificio Construcción limitada
buy_existing|exchange|edificio Vivienda anunciada en venta|monedas Compra pública|llave Alquiler público en esa vivienda
expropriate_existing|exchange|edificio Vivienda de titularidad privada|contrato Expropiación y compensación|llave Incorporación al alquiler público
empty_rehab|stack|edificio Vivienda vacía|obra Rehabilitación|llave Alquiler asequible durante el compromiso
rental_guarantee|exchange|contrato Contrato cubierto|escudo Seguro público y fondo de impago|monedas El fondo responde si hay impago
mediation|exchange|persona Propietario|contrato Oficina de mediación|persona Inquilino
rent_aid_target|route|persona Hogar que cumple requisitos|contrato Verificación de ingresos y contrato|monedas Ayuda mensual focalizada
rent_aid_universal|stack|persona Más hogares arrendatarios|contrato Verificación de contratos|monedas Ayudas a más beneficiarios
housing_first|route|persona Persona sin hogar|llave Acceso a vivienda existente|escudo Acompañamiento residencial
legal_aid|route|contrato Hogar con riesgo de desahucio|escudo Asesoramiento y defensa|reloj Tiempo para buscar una solución
mortgage_guarantee|exchange|persona Hogar con poca entrada|escudo Aval público parcial|llave Hipoteca para primera vivienda
mortgage_relief|route|monedas Intereses de hipoteca pagados|contrato Declaración fiscal|monedas Deducción aplicable
tenant_purchase|exchange|llave Inquilino de vivienda pública|contrato Opción de compra con descuento|edificio Vivienda transferida al inquilino
eviction_moratorium|compare|contrato Lanzamiento previsto|escudo Hogar vulnerable elegible|reloj Suspensión temporal del lanzamiento
transaction_tax_cut|compare|llave Primera compra elegible|escala ITP o AJD según la operación|monedas Menor coste fiscal de compra
supply_tax_cut|compare|obra Coste de ejecución de obra|escala Rebaja del ICIO|monedas Menor coste fiscal de promoción
vacancy_tax|route|edificio Vivienda vacía verificada|contrato Recargo en IRPF o Sociedades|llave Incentivo para ponerla en uso
land_tax|compare|edificio Suelo y edificio|escala Gravamen sobre el suelo|monedas Mayor coste de retener suelo
anti_flip|route|llave Compra de vivienda|reloj Reventa antes de dos años|monedas Recargo sobre el beneficio sujeto
tourist_days|compare|reloj Calendario turístico|escala Menos días permitidos|llave Posible paso al alquiler residencial
tourist_licenses|compare|contrato Solicitudes nuevas|escudo Límite a nuevas licencias|edificio Las licencias existentes continúan
seasonal_checks|route|contrato Contrato de temporada|escala Inspección del uso efectivo|llave Posible vuelta a alquiler habitual
foreign_surcharge|compare|persona Comprador no residente|escala Recargo sobre una compra nueva|monedas Mayor coste de adquisición
foreign_ban|compare|persona Comprador no residente|escudo Restricción de nuevas compras cubiertas|edificio Sin cambio en compras anteriores
transit|route|barrios Zona con vivienda asequible|red Nueva conexión de transporte|barrios Centro de empleo y servicios
strategic_urban_agency|stack|barrios Área estratégica declarada|contrato Entidad estatal coordina el desarrollo|red Planeamiento, licencias y urbanización
rural_tax_zones|compare|barrios Zona rural elegible|escala Rebaja de IRPF y Sociedades|persona Residencia o actividad efectiva
remote_work|route|barrios Zona con mala conectividad|red Mejora de la red|persona Acceso al teletrabajo
migration_removals|route|contrato Expedientes individuales|escala Tramitación y revisión judicial|red Ejecución de retornos obligatorios
migration_regularise|route|persona Persona ya residente|contrato Tramitación de arraigo|escudo Permiso resuelto
migration_construction|route|persona Contratación en origen|red Llegada de personal especializado|obra Incorporación a la construcción
migration_permits_limit|compare|red Nuevas entradas del escenario|escala Reducción gradual del flujo|barrios Menos entradas futuras
migration_seasonal_housing|route|persona Trabajadores de campaña|edificio Plazas temporales|red Estancia y retorno circular
migration_interior|exchange|barrios Zona de origen|red Mudanza voluntaria y apoyo|barrios Destino con empleo y vivienda
migration_return|route|persona Decisión voluntaria de retornar|monedas Apoyo, viaje y bonificación|red Reintegración en destino
migration_remote_workers|compare|persona Solicitantes con ingresos exteriores|escala Cupo del régimen de teletrabajo|contrato Menos permisos en ese régimen
sale_resale_cap|compare|llave Precio inicial de compra|reloj Actualización anual limitada|contrato Máximo en la reventa
sale_cost_cap|stack|obra Coste acreditado de promoción|monedas Margen máximo autorizado|contrato Precio máximo de venta
sale_general_cap|compare|contrato Precio de referencia|escala Tope general y vigilancia|contrato Venta al precio permitido
regularise_existing|route|edificio Vivienda ya construida|escala Requisitos del programa|contrato Registro y acceso a financiación
`.trim().split('\n').map(line => {
  const [id, motion, ...shots] = line.split('|');
  return {
    id: 'a3_' + id,
    motion,
    shots: shots.map(shot => {
      const separator = shot.indexOf(' ');
      return {icon: shot.slice(0, separator), text: shot.slice(separator + 1)};
    })
  };
});
