// One visual mechanism per measure. Numerical marks are schematic.
window.MOTION_ESCENAS = (() => {
  const entries = `
freeze curve Renta del contrato|Congelación|flat
index_cap curve Actualización anual|Subida máxima|step
benchmark bars Contratos comparables|Índice de referencia|reference
income_cap budget Ingresos del hogar|Límite de esfuerzo|share
cost_return formula Amortización + rentabilidad|Renta mensual|rent
spain_rent contract Renta anterior|Nueva renta en zona tensionada|zone
germany_rent bars Rentas del barrio|Referencia local + margen|margin
france_rent formula Renta de referencia + complemento justificado|Renta máxima|complement
netherlands_rent score Superficie · equipamiento · eficiencia|Puntos de calidad
sweden_rent balance Inquilinos|Propietarios|negotiation
berlin_rent curve Rentas por encima del máximo|Tope + congelación|drop
voluntary_cap exchange Alquiler asequible|Beneficio fiscal
protected_sale contract Vivienda protegida|Máximo por m² útil|protected
admin_staff queue Expedientes municipales|Refuerzo de personal|parallel
admin_parallel network Municipios|Equipo compartido|hub
admin_standard checklist Documentación exigida|Requisitos revisados|remove
admin_risk contract Declaración responsable|Control después de iniciar|reverse
admin_digital construction Obra primero|Homologación final|inspect
public_build construction Suelo y obra|Entrega escalonada|build
ppp_build plots Parcelas públicas aptas|Derecho de superficie|lease
cooperative construction Suelo cedido|Vivienda a precio de coste|coop
land_ready network Suelo sin servicios|Calles, agua y electricidad|utility
upzone construction Entorno de la estación|Más plantas permitidas|height
infill plots Suelo de servicios o rústico apto|Uso residencial habilitado|mixed
industrial construction Componentes prefabricados|Montaje modular|modules
training queue Formación en oficios|Equipos acreditados|training
building_code checklist Materiales y energía|Especificaciones técnicas revisadas|technical
rural_land plots Suelo no urbano apto|Autorizaciones puntuales|rural
buy_existing stock En venta|Alquiler público|buy
expropriate_existing stock Titularidad privada|Transferencia con compensación|transfer
empty_rehab construction Viviendas vacías|Alquiler asequible|repair
rental_guarantee fallback Impago|El fondo cubre el pago
mediation balance Propietario|Inquilino|mediation
rent_aid_target grants Hogares arrendatarios|Ayuda focalizada|target
rent_aid_universal grants Hogares arrendatarios|Cobertura más amplia|wide
housing_first route Persona sin hogar|Vivienda y acompañamiento|single
legal_aid calendar Riesgo de desahucio|Tiempo y defensa jurídica|support
mortgage_guarantee budget Ahorro para la entrada|Aval sobre parte del préstamo|guarantee
mortgage_relief budget Intereses hipotecarios|Deducción fiscal|refund
tenant_purchase stock Alquiler público|Compra por el inquilino|tenant
eviction_moratorium calendar Fecha de lanzamiento|Suspensión temporal elegible|pause
transaction_tax_cut budget ITP o AJD según la operación|Menor coste fiscal de compra|cut
supply_tax_cut budget ICIO sobre la ejecución|Menor coste fiscal de promoción|cut
vacancy_tax stock Vivienda vacía verificada|Recargo mientras siga vacía|tax
land_tax plots Valor del edificio|Gravamen sobre el suelo|tax
anti_flip calendar Compra y reventa|Recargo si se revende antes de dos años|threshold
tourist_days calendar Días de uso turístico|Cupo anual reducido|days
tourist_licenses queue Solicitudes nuevas|Las licencias vigentes siguen|gate
seasonal_checks checklist Contrato temporal|Inspección del uso efectivo|audit
foreign_surcharge budget Compra por no residente|Recargo sobre la adquisición|add
foreign_ban route Nuevas compras cubiertas|Paso cerrado a no residentes|gate
transit network Barrios asequibles|Conexión con empleo y servicios|rail
strategic_urban_agency plots Ámbitos estratégicos|Planeamiento y licencias coordinados|zones
rural_tax_zones plots Zona rural elegible|IRPF y Sociedades reducidos|ruralTax
remote_work network Zonas con poca cobertura|Mejora de conectividad|signal
migration_removals queue Expedientes individuales|Revisión judicial y ejecución|review
migration_regularise contract Personas que ya residen en España|Resolución de arraigo y permisos|stamp
migration_construction route Personal especializado en origen|Incorporación a obras|work
migration_permits_limit route Nuevas entradas del escenario|Reducción gradual del flujo|throttle
migration_seasonal_housing route Campaña y alojamiento temporal|Retorno circular|loop
migration_interior route Zona de origen|Destino con empleo y vivienda|direct
migration_return route Retorno voluntario|Viaje, apoyo y reintegración|return
migration_remote_workers queue Solicitudes de teletrabajo internacional|Cupo para este régimen|quota
sale_resale_cap curve Precio inicial protegido|Reventa con actualización limitada|resale
sale_cost_cap formula Coste acreditado + margen autorizado|Precio máximo de venta|sale
sale_general_cap curve Precio de mercado|Tope de venta y vigilancia|cap
regularise_existing stock Viviendas ya construidas|Registro de las que cumplen requisitos|register
`.trim().split('\n');
  return new Map(entries.map(entry => {
    const [key, kind, content] = entry.match(/^(\S+) (\S+) (.+)$/).slice(1);
    const [from, to, mode = ''] = content.split('|');
    return ['a3_' + key, {kind, from, to, mode}];
  }));
})();
