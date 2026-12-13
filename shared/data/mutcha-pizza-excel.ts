// Auto-generated from Evaluacion_Operativa_MP_Diciembre.xlsx (100% real client data)
import type { Branch, ResponsibleRole, ScoreValue, UrgencyLevel } from '../types/audit'

export interface ExcelSeedResponse {
  score: ScoreValue
  observation: string
  responsibleRole?: ResponsibleRole
  dueDate?: string
}

export interface ExcelSeedActionOverride {
  correctiveAction: string
  responsibleRole: ResponsibleRole
  urgency: UrgencyLevel
  dueDate: string | null
  resolved: boolean
  resolvedDate: string | null
  notes: string
}

export interface ExcelSeedAudit {
  id: string
  folio: string
  branchId: string
  auditDate: string
  auditorId: string
  auditorName: string
  excelPct: number
  excelResolvedCount: number
  excelTotalActions: number
  responses: Record<string, ExcelSeedResponse>
  actionOverrides: Record<string, ExcelSeedActionOverride>
}

export const EXCEL_MUTCHA_BRANCHES: Branch[] = [
  {
    "id": "br-alle",
    "orgId": "org-mutcha-pizza",
    "name": "Allende",
    "code": "Alle",
    "city": "Allende",
    "type": "CON_COMEDOR",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Franquiciatario Mutcha",
    "managerName": "Gerente en Turno",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-anzu",
    "orgId": "org-mutcha-pizza",
    "name": "Anzures",
    "code": "Anzu",
    "city": "Juarez",
    "type": "FOOD_COURT",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Milton",
    "managerName": "Joshua",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-berne",
    "orgId": "org-mutcha-pizza",
    "name": "Berneses",
    "code": "Berne",
    "city": "San Nicolas",
    "type": "CON_COMEDOR",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Benjamin",
    "managerName": "Maye",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-ciud",
    "orgId": "org-mutcha-pizza",
    "name": "Ciudadela",
    "code": "Ciud",
    "city": "Juarez",
    "type": "FOOD_COURT",
    "ownership": "PROPIA",
    "franchiseeName": "Ing. Marquez",
    "managerName": "Juany",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-contr",
    "orgId": "org-mutcha-pizza",
    "name": "Contry",
    "code": "Contr",
    "city": "Monterrey",
    "type": "CON_COMEDOR",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Angeles",
    "managerName": "Víctor",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-ciene",
    "orgId": "org-mutcha-pizza",
    "name": "Cienega",
    "code": "Ciene",
    "city": "Cienega de Flores",
    "type": "CON_COMEDOR",
    "ownership": "PROPIA",
    "franchiseeName": "Ing. Marquez",
    "managerName": "Evelin",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-diego",
    "orgId": "org-mutcha-pizza",
    "name": "Diego Diaz",
    "code": "Diego",
    "city": "San Nicolas",
    "type": "CON_COMEDOR",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Sra. Lucy",
    "managerName": "Hilda",
    "assignedAuditorId": "usr-aud-nestor",
    "assignedAuditorName": "Néstor",
    "active": true,
    "managerId": "usr-mgr-diego",
    "franchiseeId": "usr-franq-lucy",
    "historicalScores": [
      {
        "period": "2026-10",
        "label": "Oct",
        "percentage": 85.4
      },
      {
        "period": "2026-11",
        "label": "Nov",
        "percentage": 88.1
      }
    ]
  },
  {
    "id": "br-fundad",
    "orgId": "org-mutcha-pizza",
    "name": "Fundadores",
    "code": "Fundad",
    "city": "Saltillo",
    "type": "CON_COMEDOR",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Luis Fernando",
    "managerName": "Melissa",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-gale",
    "orgId": "org-mutcha-pizza",
    "name": "Galeana",
    "code": "Gale",
    "city": "Galeana",
    "type": "CON_COMEDOR",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Andres",
    "managerName": "Carlos",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-garci",
    "orgId": "org-mutcha-pizza",
    "name": "García",
    "code": "Garci",
    "city": "Garcia",
    "type": "CON_COMEDOR",
    "ownership": "PROPIA",
    "franchiseeName": "Ing. Marquez",
    "managerName": "Rubicelia",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-house",
    "orgId": "org-mutcha-pizza",
    "name": "House SF",
    "code": "House",
    "city": "Juarez",
    "type": "CON_COMEDOR",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Ricardo",
    "managerName": "Alondra",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-huin",
    "orgId": "org-mutcha-pizza",
    "name": "Huinala",
    "code": "Huin",
    "city": "Apodaca",
    "type": "FOOD_COURT",
    "ownership": "PROPIA",
    "franchiseeName": "Ing Marquez",
    "managerName": "Lety",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-lafe",
    "orgId": "org-mutcha-pizza",
    "name": "La Fe",
    "code": "La Fe",
    "city": "San Nicolas",
    "type": "CON_COMEDOR",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Sres GZZ",
    "managerName": "José",
    "assignedAuditorId": "usr-aud-erika",
    "assignedAuditorName": "Erika",
    "active": true,
    "franchiseeId": "usr-franq-lucy",
    "historicalScores": [
      {
        "period": "2026-10",
        "label": "Oct",
        "percentage": 80.3
      },
      {
        "period": "2026-11",
        "label": "Nov",
        "percentage": 82.7
      }
    ]
  },
  {
    "id": "br-linar",
    "orgId": "org-mutcha-pizza",
    "name": "Linares",
    "code": "Linar",
    "city": "Linares",
    "type": "CON_COMEDOR",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Oscar Adame",
    "managerName": "Dalia",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-lindav",
    "orgId": "org-mutcha-pizza",
    "name": "Linda Vista",
    "code": "Linda V",
    "city": "Guadalupe",
    "type": "CON_COMEDOR",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Sres. GZZ",
    "managerName": "Jorge",
    "assignedAuditorId": "usr-aud-erika",
    "assignedAuditorName": "Erika",
    "active": true,
    "franchiseeId": "usr-franq-lucy",
    "historicalScores": [
      {
        "period": "2026-10",
        "label": "Oct",
        "percentage": 80.5
      },
      {
        "period": "2026-11",
        "label": "Nov",
        "percentage": 82.9
      }
    ]
  },
  {
    "id": "br-livas",
    "orgId": "org-mutcha-pizza",
    "name": "Pablo Livas",
    "code": "Livas",
    "city": "Guadalupe",
    "type": "FOOD_COURT",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Luis Abraham",
    "managerName": "Lucy",
    "assignedAuditorId": "usr-aud-erika",
    "assignedAuditorName": "Erika",
    "active": true,
    "historicalScores": [
      {
        "period": "2026-10",
        "label": "Oct",
        "percentage": 85.6
      },
      {
        "period": "2026-11",
        "label": "Nov",
        "percentage": 88.0
      }
    ]
  },
  {
    "id": "br-marg",
    "orgId": "org-mutcha-pizza",
    "name": "Margaritas",
    "code": "Marg",
    "city": "Guadalupe",
    "type": "CON_COMEDOR",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Milton",
    "managerName": "Sarahí",
    "assignedAuditorId": "usr-aud-nestor",
    "assignedAuditorName": "Néstor",
    "active": true,
    "historicalScores": [
      {
        "period": "2026-10",
        "label": "Oct",
        "percentage": 81.8
      },
      {
        "period": "2026-11",
        "label": "Nov",
        "percentage": 84.2
      }
    ]
  },
  {
    "id": "br-metro",
    "orgId": "org-mutcha-pizza",
    "name": "Metroplex",
    "code": "Metro",
    "city": "Apodaca",
    "type": "CON_COMEDOR",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Liz Mancilla",
    "managerName": "Estefany",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-montem",
    "orgId": "org-mutcha-pizza",
    "name": "Montemorelos",
    "code": "Montem",
    "city": "Montemorelos",
    "type": "CON_COMEDOR",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Hector",
    "managerName": "Juan",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-pesque",
    "orgId": "org-mutcha-pizza",
    "name": "Pesquería",
    "code": "Pesque",
    "city": "Pesqueria",
    "type": "CON_COMEDOR",
    "ownership": "PROPIA",
    "franchiseeName": "Ing. Marquez",
    "managerName": "Sergio",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-plazam",
    "orgId": "org-mutcha-pizza",
    "name": "Plaza Mexico",
    "code": "Plaza M",
    "city": "Monterrey",
    "type": "FOOD_COURT",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Martha Tenorio",
    "managerName": "Rubi",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-ramosa",
    "orgId": "org-mutcha-pizza",
    "name": "Ramoz Arizpe",
    "code": "RamosA",
    "city": "Monterrey",
    "type": "CON_COMEDOR",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Luis Fernando",
    "managerName": "Alejandra",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-rauls",
    "orgId": "org-mutcha-pizza",
    "name": "Raul Salinas",
    "code": "Raul S",
    "city": "Escobedo",
    "type": "CON_COMEDOR",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Luis Elizondo",
    "managerName": "Berenice",
    "assignedAuditorId": "usr-aud-erika",
    "assignedAuditorName": "Erika",
    "active": true,
    "historicalScores": [
      {
        "period": "2026-10",
        "label": "Oct",
        "percentage": 84.1
      },
      {
        "period": "2026-11",
        "label": "Nov",
        "percentage": 86.5
      }
    ]
  },
  {
    "id": "br-rioja",
    "orgId": "org-mutcha-pizza",
    "name": "Rioja",
    "code": "Rioja",
    "city": "Monterrey",
    "type": "CON_COMEDOR",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Roberto Almaguer",
    "managerName": "Jessica",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-salinasv",
    "orgId": "org-mutcha-pizza",
    "name": "Salinas Victoria",
    "code": "Salinas V",
    "city": "Salinas Victoria",
    "type": "CON_COMEDOR",
    "ownership": "PROPIA",
    "franchiseeName": "Ing. Marquez",
    "managerName": "Raúl",
    "assignedAuditorId": "usr-aud-nestor",
    "assignedAuditorName": "Néstor",
    "active": true,
    "historicalScores": [
      {
        "period": "2026-10",
        "label": "Oct",
        "percentage": 78.6
      },
      {
        "period": "2026-11",
        "label": "Nov",
        "percentage": 81.0
      }
    ]
  },
  {
    "id": "br-santae",
    "orgId": "org-mutcha-pizza",
    "name": "Santa Elena",
    "code": "Santa E",
    "city": "Zuazua",
    "type": "CON_COMEDOR",
    "ownership": "PROPIA",
    "franchiseeName": "Ing Marquez",
    "managerName": "Caren",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-santar",
    "orgId": "org-mutcha-pizza",
    "name": "Santa Rosa",
    "code": "Santa R",
    "city": "Apodaca",
    "type": "FOOD_COURT",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Sr. Ochoa",
    "managerName": "José",
    "assignedAuditorId": "usr-aud-nestor",
    "assignedAuditorName": "Néstor",
    "active": true,
    "historicalScores": [
      {
        "period": "2026-10",
        "label": "Oct",
        "percentage": 76.0
      },
      {
        "period": "2026-11",
        "label": "Nov",
        "percentage": 78.4
      }
    ]
  },
  {
    "id": "br-soli",
    "orgId": "org-mutcha-pizza",
    "name": "Solidaridad",
    "code": "Soli",
    "city": "Monterrey",
    "type": "CON_COMEDOR",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Luis Miguel Elizondo",
    "managerName": "Daniela",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-topoc",
    "orgId": "org-mutcha-pizza",
    "name": "Topo Chico",
    "code": "TopoC",
    "city": "Monterrey",
    "type": "FOOD_COURT",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Martha Tenorio",
    "managerName": "Neisy",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-vistas",
    "orgId": "org-mutcha-pizza",
    "name": "Vistas",
    "code": "Vistas",
    "city": "Juarez",
    "type": "CON_COMEDOR",
    "ownership": "FRANQUICIA",
    "franchiseeName": "Luis Elizondo",
    "managerName": "Gerente en Turno",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  },
  {
    "id": "br-zua",
    "orgId": "org-mutcha-pizza",
    "name": "Zuazua",
    "code": "Zua",
    "city": "Zuazua",
    "type": "CON_COMEDOR",
    "ownership": "PROPIA",
    "franchiseeName": "Ing. Marquez",
    "managerName": "Haide",
    "assignedAuditorId": "usr-aud-santos",
    "assignedAuditorName": "Santos",
    "active": true
  }
]

export const EXCEL_MUTCHA_AUDITS: ExcelSeedAudit[] = [
  {
    "id": "aud-mp-diego-202612",
    "folio": "MP-2026-12-001",
    "branchId": "br-diego",
    "auditDate": "2026-12-09",
    "auditorId": "usr-aud-nestor",
    "auditorName": "Néstor",
    "excelPct": 90.3,
    "excelResolvedCount": 0,
    "excelTotalActions": 8,
    "responses": {
      "im-01": {
        "score": 5,
        "observation": ""
      },
      "im-02": {
        "score": 5,
        "observation": ""
      },
      "im-03": {
        "score": 5,
        "observation": ""
      },
      "im-04": {
        "score": 5,
        "observation": ""
      },
      "im-05": {
        "score": 5,
        "observation": ""
      },
      "im-06": {
        "score": 5,
        "observation": ""
      },
      "im-07": {
        "score": 5,
        "observation": ""
      },
      "im-08": {
        "score": 5,
        "observation": ""
      },
      "im-09": {
        "score": 5,
        "observation": ""
      },
      "im-10": {
        "score": 0,
        "observation": "Arreglo de plafones de comedor",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-23"
      },
      "im-11": {
        "score": 5,
        "observation": ""
      },
      "im-12": {
        "score": 5,
        "observation": ""
      },
      "im-13": {
        "score": 5,
        "observation": ""
      },
      "im-14": {
        "score": 5,
        "observation": ""
      },
      "im-15": {
        "score": 5,
        "observation": ""
      },
      "im-16": {
        "score": 0,
        "observation": "Piso sucio",
        "responsibleRole": "CAJA",
        "dueDate": "2026-12-10"
      },
      "im-17": {
        "score": 5,
        "observation": ""
      },
      "im-18": {
        "score": 5,
        "observation": ""
      },
      "im-19": {
        "score": 5,
        "observation": ""
      },
      "im-20": {
        "score": 5,
        "observation": ""
      },
      "im-21": {
        "score": 5,
        "observation": ""
      },
      "im-22": {
        "score": 0,
        "observation": "Limpieza y reparar empaques dañados",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-23"
      },
      "im-23": {
        "score": 5,
        "observation": ""
      },
      "im-24": {
        "score": 0,
        "observation": "Limpieza campanas y horno areas accesibles de limpieza",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-11"
      },
      "im-25": {
        "score": 5,
        "observation": ""
      },
      "im-26": {
        "score": 0,
        "observation": "Limpieza bote de proceso de masa (harina)",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-10"
      },
      "im-27": {
        "score": 5,
        "observation": ""
      },
      "pr-01": {
        "score": 5,
        "observation": ""
      },
      "pr-02": {
        "score": 5,
        "observation": ""
      },
      "pr-03": {
        "score": 5,
        "observation": ""
      },
      "pr-04": {
        "score": 5,
        "observation": ""
      },
      "pr-05": {
        "score": 5,
        "observation": ""
      },
      "pr-06": {
        "score": 5,
        "observation": ""
      },
      "pr-07": {
        "score": 5,
        "observation": ""
      },
      "pr-08": {
        "score": 5,
        "observation": ""
      },
      "pr-09": {
        "score": "NA",
        "observation": ""
      },
      "pr-10": {
        "score": 5,
        "observation": ""
      },
      "pr-11": {
        "score": 5,
        "observation": ""
      },
      "pr-12": {
        "score": 5,
        "observation": ""
      },
      "pr-13": {
        "score": 5,
        "observation": ""
      },
      "pr-14": {
        "score": 5,
        "observation": ""
      },
      "pr-15": {
        "score": 5,
        "observation": ""
      },
      "pr-16": {
        "score": 5,
        "observation": ""
      },
      "sv-01": {
        "score": 5,
        "observation": ""
      },
      "sv-02": {
        "score": 5,
        "observation": ""
      },
      "sv-03": {
        "score": 5,
        "observation": ""
      },
      "sv-04": {
        "score": 5,
        "observation": ""
      },
      "sv-05": {
        "score": 5,
        "observation": ""
      },
      "sv-06": {
        "score": 5,
        "observation": ""
      },
      "sv-07": {
        "score": 5,
        "observation": ""
      },
      "sv-08": {
        "score": 5,
        "observation": ""
      },
      "op-01": {
        "score": 0,
        "observation": "Falta horario publicado",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-16"
      },
      "op-02": {
        "score": 0,
        "observation": "Limpieza de suciedad en el techo alado de campana",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-11"
      },
      "op-03": {
        "score": 5,
        "observation": ""
      },
      "op-04": {
        "score": 5,
        "observation": ""
      },
      "op-05": {
        "score": 5,
        "observation": ""
      },
      "op-06": {
        "score": 5,
        "observation": ""
      },
      "op-07": {
        "score": 5,
        "observation": ""
      },
      "op-08": {
        "score": 5,
        "observation": ""
      },
      "op-09": {
        "score": 5,
        "observation": ""
      },
      "op-10": {
        "score": 5,
        "observation": ""
      },
      "op-11": {
        "score": 5,
        "observation": ""
      },
      "op-12": {
        "score": 5,
        "observation": ""
      },
      "op-13": {
        "score": 5,
        "observation": ""
      },
      "op-14": {
        "score": 5,
        "observation": ""
      },
      "op-15": {
        "score": 5,
        "observation": "0.30590000000000001"
      },
      "op-16": {
        "score": 5,
        "observation": ""
      },
      "op-17": {
        "score": 5,
        "observation": ""
      },
      "ad-01": {
        "score": 5,
        "observation": ""
      },
      "ad-02": {
        "score": 5,
        "observation": ""
      },
      "ad-03": {
        "score": 5,
        "observation": ""
      },
      "ad-04": {
        "score": 5,
        "observation": ""
      },
      "ad-05": {
        "score": 5,
        "observation": ""
      },
      "ad-06": {
        "score": 5,
        "observation": ""
      },
      "ad-07": {
        "score": 0,
        "observation": "Fuera de tiempo",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-23"
      }
    },
    "actionOverrides": {
      "im-10": {
        "correctiveAction": "Arreglo de plafones de comedor",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-23",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-16": {
        "correctiveAction": "Piso sucio",
        "responsibleRole": "CAJA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-10",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-22": {
        "correctiveAction": "Limpieza y reparar empaques dañados",
        "responsibleRole": "COCINA",
        "urgency": "ALTA",
        "dueDate": "2026-12-23",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-24": {
        "correctiveAction": "Limpieza campanas y horno areas accesibles de limpieza",
        "responsibleRole": "COCINA",
        "urgency": "ALTA",
        "dueDate": "2026-12-11",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-26": {
        "correctiveAction": "Limpieza bote de proceso de masa (harina)",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-10",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "op-01": {
        "correctiveAction": "Falta horario publicado",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-16",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "op-02": {
        "correctiveAction": "Limpieza de suciedad en el techo alado de campana",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-11",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "ad-07": {
        "correctiveAction": "Fuera de tiempo",
        "responsibleRole": "GERENTE",
        "urgency": "ALTA",
        "dueDate": "2026-12-23",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      }
    }
  },
  {
    "id": "aud-mp-livas-202612",
    "folio": "MP-2026-12-002",
    "branchId": "br-livas",
    "auditDate": "2026-12-08",
    "auditorId": "usr-aud-erika",
    "auditorName": "Erika",
    "excelPct": 89.8,
    "excelResolvedCount": 1,
    "excelTotalActions": 10,
    "responses": {
      "im-01": {
        "score": 5,
        "observation": ""
      },
      "im-02": {
        "score": 0,
        "observation": "Letras \"Mutcha\" no prenden",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-22"
      },
      "im-03": {
        "score": 0,
        "observation": "Cristal puerta principal roto",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-22"
      },
      "im-04": {
        "score": 0,
        "observation": "Acceso con basura",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-09"
      },
      "im-05": {
        "score": "NA",
        "observation": ""
      },
      "im-06": {
        "score": "NA",
        "observation": ""
      },
      "im-07": {
        "score": 5,
        "observation": ""
      },
      "im-08": {
        "score": 5,
        "observation": ""
      },
      "im-09": {
        "score": 0,
        "observation": "Limpiar detrás de equipos de cómputo",
        "responsibleRole": "CAJA",
        "dueDate": "2026-12-08"
      },
      "im-10": {
        "score": "NA",
        "observation": ""
      },
      "im-11": {
        "score": 5,
        "observation": ""
      },
      "im-12": {
        "score": 5,
        "observation": ""
      },
      "im-13": {
        "score": 5,
        "observation": ""
      },
      "im-14": {
        "score": 5,
        "observation": ""
      },
      "im-15": {
        "score": 5,
        "observation": ""
      },
      "im-16": {
        "score": "NA",
        "observation": ""
      },
      "im-17": {
        "score": "NA",
        "observation": ""
      },
      "im-18": {
        "score": "NA",
        "observation": ""
      },
      "im-19": {
        "score": 5,
        "observation": ""
      },
      "im-20": {
        "score": 5,
        "observation": ""
      },
      "im-21": {
        "score": 5,
        "observation": ""
      },
      "im-22": {
        "score": 0,
        "observation": "Cambio de empaques",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-15"
      },
      "im-23": {
        "score": 5,
        "observation": ""
      },
      "im-24": {
        "score": 5,
        "observation": ""
      },
      "im-25": {
        "score": 0,
        "observation": "No usar trapos verdes en cocina",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-08"
      },
      "im-26": {
        "score": 5,
        "observation": ""
      },
      "im-27": {
        "score": 0,
        "observation": "Ordenar zink",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-10"
      },
      "pr-01": {
        "score": 5,
        "observation": ""
      },
      "pr-02": {
        "score": 5,
        "observation": ""
      },
      "pr-03": {
        "score": 5,
        "observation": ""
      },
      "pr-04": {
        "score": 5,
        "observation": ""
      },
      "pr-05": {
        "score": 5,
        "observation": ""
      },
      "pr-06": {
        "score": 5,
        "observation": ""
      },
      "pr-07": {
        "score": 5,
        "observation": ""
      },
      "pr-08": {
        "score": 5,
        "observation": ""
      },
      "pr-09": {
        "score": 5,
        "observation": ""
      },
      "pr-10": {
        "score": 5,
        "observation": ""
      },
      "pr-11": {
        "score": 5,
        "observation": ""
      },
      "pr-12": {
        "score": 5,
        "observation": ""
      },
      "pr-13": {
        "score": 5,
        "observation": ""
      },
      "pr-14": {
        "score": 5,
        "observation": ""
      },
      "pr-15": {
        "score": 5,
        "observation": ""
      },
      "pr-16": {
        "score": 5,
        "observation": ""
      },
      "sv-01": {
        "score": 5,
        "observation": ""
      },
      "sv-02": {
        "score": 5,
        "observation": ""
      },
      "sv-03": {
        "score": 5,
        "observation": ""
      },
      "sv-04": {
        "score": 5,
        "observation": ""
      },
      "sv-05": {
        "score": 5,
        "observation": ""
      },
      "sv-06": {
        "score": 5,
        "observation": ""
      },
      "sv-07": {
        "score": 5,
        "observation": ""
      },
      "sv-08": {
        "score": 5,
        "observation": ""
      },
      "op-01": {
        "score": 0,
        "observation": "Sin horario publicado",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-15"
      },
      "op-02": {
        "score": 5,
        "observation": ""
      },
      "op-03": {
        "score": 0,
        "observation": "Falta plafón en el techo",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-22"
      },
      "op-04": {
        "score": 5,
        "observation": ""
      },
      "op-05": {
        "score": 5,
        "observation": ""
      },
      "op-06": {
        "score": 5,
        "observation": ""
      },
      "op-07": {
        "score": 5,
        "observation": ""
      },
      "op-08": {
        "score": 5,
        "observation": ""
      },
      "op-09": {
        "score": 5,
        "observation": ""
      },
      "op-10": {
        "score": 5,
        "observation": ""
      },
      "op-11": {
        "score": 5,
        "observation": ""
      },
      "op-12": {
        "score": 5,
        "observation": ""
      },
      "op-13": {
        "score": 5,
        "observation": ""
      },
      "op-14": {
        "score": 0,
        "observation": "Pantalla de capacitación no encendida",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-15"
      },
      "op-15": {
        "score": 5,
        "observation": ""
      },
      "op-16": {
        "score": 5,
        "observation": ""
      },
      "op-17": {
        "score": 5,
        "observation": ""
      },
      "ad-01": {
        "score": 5,
        "observation": ""
      },
      "ad-02": {
        "score": 5,
        "observation": ""
      },
      "ad-03": {
        "score": 5,
        "observation": ""
      },
      "ad-04": {
        "score": 5,
        "observation": ""
      },
      "ad-05": {
        "score": 5,
        "observation": ""
      },
      "ad-06": {
        "score": 5,
        "observation": ""
      },
      "ad-07": {
        "score": 5,
        "observation": ""
      }
    },
    "actionOverrides": {
      "im-02": {
        "correctiveAction": "Letras \"Mutcha\" no prenden",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-22",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-03": {
        "correctiveAction": "Cristal puerta principal roto",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-22",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-04": {
        "correctiveAction": "Acceso con basura",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-09": {
        "correctiveAction": "Limpiar detrás de equipos de cómputo",
        "responsibleRole": "CAJA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-08",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-22": {
        "correctiveAction": "Cambio de empaques",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-15",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-25": {
        "correctiveAction": "No usar trapos verdes en cocina",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-08",
        "resolved": true,
        "resolvedDate": "2026-12-08",
        "notes": ""
      },
      "im-27": {
        "correctiveAction": "Ordenar zink",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-10",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "op-01": {
        "correctiveAction": "Sin horario publicado",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-15",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "op-03": {
        "correctiveAction": "Falta plafón en el techo",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-22",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "op-14": {
        "correctiveAction": "Pantalla de capacitación no encendida",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-15",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      }
    }
  },
  {
    "id": "aud-mp-rauls-202612",
    "folio": "MP-2026-12-003",
    "branchId": "br-rauls",
    "auditDate": "2026-12-08",
    "auditorId": "usr-aud-erika",
    "auditorName": "Erika",
    "excelPct": 88.32,
    "excelResolvedCount": 0,
    "excelTotalActions": 10,
    "responses": {
      "im-01": {
        "score": 5,
        "observation": ""
      },
      "im-02": {
        "score": 0,
        "observation": "Letrero no prende completo",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-22"
      },
      "im-03": {
        "score": 5,
        "observation": ""
      },
      "im-04": {
        "score": 5,
        "observation": ""
      },
      "im-05": {
        "score": 5,
        "observation": ""
      },
      "im-06": {
        "score": 5,
        "observation": ""
      },
      "im-07": {
        "score": 5,
        "observation": ""
      },
      "im-08": {
        "score": 5,
        "observation": ""
      },
      "im-09": {
        "score": 0,
        "observation": "Limpiar vinilo debajo del mostrador",
        "responsibleRole": "CAJA",
        "dueDate": "2026-12-08"
      },
      "im-10": {
        "score": 5,
        "observation": ""
      },
      "im-11": {
        "score": 5,
        "observation": ""
      },
      "im-12": {
        "score": 5,
        "observation": ""
      },
      "im-13": {
        "score": 5,
        "observation": ""
      },
      "im-14": {
        "score": 5,
        "observation": ""
      },
      "im-15": {
        "score": 5,
        "observation": ""
      },
      "im-16": {
        "score": 0,
        "observation": "Limpiar piso del baño, pared junto a lavabo",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-08"
      },
      "im-17": {
        "score": 5,
        "observation": ""
      },
      "im-18": {
        "score": 5,
        "observation": ""
      },
      "im-19": {
        "score": 5,
        "observation": ""
      },
      "im-20": {
        "score": 0,
        "observation": "Limpiar varillas de rack",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-09"
      },
      "im-21": {
        "score": 5,
        "observation": ""
      },
      "im-22": {
        "score": 0,
        "observation": "Mtto mesa fría",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-22"
      },
      "im-23": {
        "score": 0,
        "observation": "Limpieza y mtto de empaques y puertas",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-15"
      },
      "im-24": {
        "score": 5,
        "observation": ""
      },
      "im-25": {
        "score": 5,
        "observation": ""
      },
      "im-26": {
        "score": 5,
        "observation": ""
      },
      "im-27": {
        "score": 0,
        "observation": "Limpieza debajo de tarja",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-09"
      },
      "pr-01": {
        "score": 5,
        "observation": ""
      },
      "pr-02": {
        "score": 5,
        "observation": ""
      },
      "pr-03": {
        "score": 5,
        "observation": ""
      },
      "pr-04": {
        "score": 5,
        "observation": ""
      },
      "pr-05": {
        "score": 5,
        "observation": ""
      },
      "pr-06": {
        "score": 5,
        "observation": ""
      },
      "pr-07": {
        "score": 5,
        "observation": ""
      },
      "pr-08": {
        "score": 5,
        "observation": ""
      },
      "pr-09": {
        "score": 5,
        "observation": ""
      },
      "pr-10": {
        "score": 5,
        "observation": ""
      },
      "pr-11": {
        "score": 5,
        "observation": ""
      },
      "pr-12": {
        "score": 5,
        "observation": ""
      },
      "pr-13": {
        "score": 5,
        "observation": ""
      },
      "pr-14": {
        "score": 5,
        "observation": ""
      },
      "pr-15": {
        "score": 5,
        "observation": ""
      },
      "pr-16": {
        "score": 5,
        "observation": ""
      },
      "sv-01": {
        "score": 5,
        "observation": ""
      },
      "sv-02": {
        "score": 5,
        "observation": ""
      },
      "sv-03": {
        "score": 5,
        "observation": ""
      },
      "sv-04": {
        "score": 5,
        "observation": ""
      },
      "sv-05": {
        "score": 5,
        "observation": ""
      },
      "sv-06": {
        "score": 5,
        "observation": ""
      },
      "sv-07": {
        "score": 5,
        "observation": ""
      },
      "sv-08": {
        "score": 5,
        "observation": ""
      },
      "op-01": {
        "score": 0,
        "observation": "Sin horario publicado",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-15"
      },
      "op-02": {
        "score": 5,
        "observation": ""
      },
      "op-03": {
        "score": 0,
        "observation": "Faltan plafones en cocina",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-22"
      },
      "op-04": {
        "score": 5,
        "observation": ""
      },
      "op-05": {
        "score": 5,
        "observation": ""
      },
      "op-06": {
        "score": 5,
        "observation": ""
      },
      "op-07": {
        "score": 5,
        "observation": ""
      },
      "op-08": {
        "score": 5,
        "observation": ""
      },
      "op-09": {
        "score": 5,
        "observation": ""
      },
      "op-10": {
        "score": 5,
        "observation": ""
      },
      "op-11": {
        "score": 5,
        "observation": ""
      },
      "op-12": {
        "score": 5,
        "observation": ""
      },
      "op-13": {
        "score": 5,
        "observation": ""
      },
      "op-14": {
        "score": 5,
        "observation": ""
      },
      "op-15": {
        "score": 5,
        "observation": ""
      },
      "op-16": {
        "score": 5,
        "observation": ""
      },
      "op-17": {
        "score": 5,
        "observation": ""
      },
      "ad-01": {
        "score": 5,
        "observation": ""
      },
      "ad-02": {
        "score": 5,
        "observation": ""
      },
      "ad-03": {
        "score": 0,
        "observation": "Sin detectores de humo",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-15"
      },
      "ad-04": {
        "score": 5,
        "observation": ""
      },
      "ad-05": {
        "score": 5,
        "observation": ""
      },
      "ad-06": {
        "score": 5,
        "observation": ""
      },
      "ad-07": {
        "score": 5,
        "observation": ""
      }
    },
    "actionOverrides": {
      "im-02": {
        "correctiveAction": "Letrero no prende completo",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-22",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-09": {
        "correctiveAction": "Limpiar vinilo debajo del mostrador",
        "responsibleRole": "CAJA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-08",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-16": {
        "correctiveAction": "Limpiar piso del baño, pared junto a lavabo",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-08",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-20": {
        "correctiveAction": "Limpiar varillas de rack",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-22": {
        "correctiveAction": "Mtto mesa fría",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-22",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-23": {
        "correctiveAction": "Limpieza y mtto de empaques y puertas",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-15",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-27": {
        "correctiveAction": "Limpieza debajo de tarja",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "op-01": {
        "correctiveAction": "Sin horario publicado",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-15",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "op-03": {
        "correctiveAction": "Faltan plafones en cocina",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-22",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "ad-03": {
        "correctiveAction": "Sin detectores de humo",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-15",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      }
    }
  },
  {
    "id": "aud-mp-marg-202612",
    "folio": "MP-2026-12-004",
    "branchId": "br-marg",
    "auditDate": "2026-12-08",
    "auditorId": "usr-aud-nestor",
    "auditorName": "Néstor",
    "excelPct": 85.98,
    "excelResolvedCount": 6,
    "excelTotalActions": 12,
    "responses": {
      "im-01": {
        "score": 5,
        "observation": ""
      },
      "im-02": {
        "score": 0,
        "observation": "Seguimiento mtto",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-22"
      },
      "im-03": {
        "score": 0,
        "observation": "Puerta sucia de entrada",
        "responsibleRole": "CAJA",
        "dueDate": "2026-12-09"
      },
      "im-04": {
        "score": 5,
        "observation": ""
      },
      "im-05": {
        "score": 5,
        "observation": ""
      },
      "im-06": {
        "score": "NA",
        "observation": ""
      },
      "im-07": {
        "score": 5,
        "observation": ""
      },
      "im-08": {
        "score": 5,
        "observation": ""
      },
      "im-09": {
        "score": 5,
        "observation": ""
      },
      "im-10": {
        "score": 5,
        "observation": ""
      },
      "im-11": {
        "score": 5,
        "observation": ""
      },
      "im-12": {
        "score": 5,
        "observation": ""
      },
      "im-13": {
        "score": 5,
        "observation": ""
      },
      "im-14": {
        "score": 5,
        "observation": ""
      },
      "im-15": {
        "score": 5,
        "observation": ""
      },
      "im-16": {
        "score": 5,
        "observation": ""
      },
      "im-17": {
        "score": 5,
        "observation": ""
      },
      "im-18": {
        "score": 5,
        "observation": ""
      },
      "im-19": {
        "score": 5,
        "observation": ""
      },
      "im-20": {
        "score": 0,
        "observation": "Limpieza de rack de rolado y cortina de rolado",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-10"
      },
      "im-21": {
        "score": 5,
        "observation": ""
      },
      "im-22": {
        "score": 0,
        "observation": "Limpieza de empaques",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-09"
      },
      "im-23": {
        "score": 0,
        "observation": "Limpieza en area de ventilacion refrigerador mostrador",
        "responsibleRole": "CAJA",
        "dueDate": "2026-12-09"
      },
      "im-24": {
        "score": 0,
        "observation": "Limpieza horno y  campana",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-10"
      },
      "im-25": {
        "score": 5,
        "observation": ""
      },
      "im-26": {
        "score": 0,
        "observation": "Contenedor de charolas de pizza sucio/Bote de mezcla de harina",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-09"
      },
      "im-27": {
        "score": 5,
        "observation": ""
      },
      "pr-01": {
        "score": 5,
        "observation": ""
      },
      "pr-02": {
        "score": 5,
        "observation": ""
      },
      "pr-03": {
        "score": 5,
        "observation": ""
      },
      "pr-04": {
        "score": 5,
        "observation": ""
      },
      "pr-05": {
        "score": 5,
        "observation": ""
      },
      "pr-06": {
        "score": 5,
        "observation": ""
      },
      "pr-07": {
        "score": 5,
        "observation": ""
      },
      "pr-08": {
        "score": 5,
        "observation": ""
      },
      "pr-09": {
        "score": 5,
        "observation": ""
      },
      "pr-10": {
        "score": 5,
        "observation": ""
      },
      "pr-11": {
        "score": 5,
        "observation": ""
      },
      "pr-12": {
        "score": 5,
        "observation": ""
      },
      "pr-13": {
        "score": 5,
        "observation": ""
      },
      "pr-14": {
        "score": 5,
        "observation": ""
      },
      "pr-15": {
        "score": 5,
        "observation": ""
      },
      "pr-16": {
        "score": 5,
        "observation": ""
      },
      "sv-01": {
        "score": 5,
        "observation": ""
      },
      "sv-02": {
        "score": 5,
        "observation": ""
      },
      "sv-03": {
        "score": 5,
        "observation": ""
      },
      "sv-04": {
        "score": 5,
        "observation": ""
      },
      "sv-05": {
        "score": 5,
        "observation": ""
      },
      "sv-06": {
        "score": 5,
        "observation": ""
      },
      "sv-07": {
        "score": 5,
        "observation": ""
      },
      "sv-08": {
        "score": 5,
        "observation": ""
      },
      "op-01": {
        "score": 0,
        "observation": "Falta horario publicado",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-15"
      },
      "op-02": {
        "score": 0,
        "observation": "Mesa de corte limpieza en parte de arriba",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-09"
      },
      "op-03": {
        "score": 0,
        "observation": "Limpieza en cable con harina alado de amasadora",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-09"
      },
      "op-04": {
        "score": 5,
        "observation": ""
      },
      "op-05": {
        "score": 5,
        "observation": ""
      },
      "op-06": {
        "score": 5,
        "observation": ""
      },
      "op-07": {
        "score": 5,
        "observation": ""
      },
      "op-08": {
        "score": 5,
        "observation": ""
      },
      "op-09": {
        "score": 5,
        "observation": ""
      },
      "op-10": {
        "score": 5,
        "observation": ""
      },
      "op-11": {
        "score": 5,
        "observation": ""
      },
      "op-12": {
        "score": 5,
        "observation": ""
      },
      "op-13": {
        "score": 5,
        "observation": ""
      },
      "op-14": {
        "score": 0,
        "observation": "Pantalla de capacitacion",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-09"
      },
      "op-15": {
        "score": 5,
        "observation": "0.31809999999999999"
      },
      "op-16": {
        "score": 5,
        "observation": ""
      },
      "op-17": {
        "score": 5,
        "observation": ""
      },
      "ad-01": {
        "score": 5,
        "observation": ""
      },
      "ad-02": {
        "score": 5,
        "observation": ""
      },
      "ad-03": {
        "score": 5,
        "observation": ""
      },
      "ad-04": {
        "score": 0,
        "observation": "Falta bitacoras de temperatura",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-10"
      },
      "ad-05": {
        "score": 5,
        "observation": ""
      },
      "ad-06": {
        "score": 5,
        "observation": ""
      },
      "ad-07": {
        "score": 5,
        "observation": ""
      }
    },
    "actionOverrides": {
      "im-02": {
        "correctiveAction": "Seguimiento mtto",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-22",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-03": {
        "correctiveAction": "Puerta sucia de entrada",
        "responsibleRole": "CAJA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-20": {
        "correctiveAction": "Limpieza de rack de rolado y cortina de rolado",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-10",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-22": {
        "correctiveAction": "Limpieza de empaques",
        "responsibleRole": "COCINA",
        "urgency": "ALTA",
        "dueDate": "2026-12-09",
        "resolved": true,
        "resolvedDate": "2026-12-08",
        "notes": ""
      },
      "im-23": {
        "correctiveAction": "Limpieza en area de ventilacion refrigerador mostrador",
        "responsibleRole": "CAJA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-24": {
        "correctiveAction": "Limpieza horno y  campana",
        "responsibleRole": "COCINA",
        "urgency": "ALTA",
        "dueDate": "2026-12-10",
        "resolved": true,
        "resolvedDate": "2026-12-08",
        "notes": "Horno pdte"
      },
      "im-26": {
        "correctiveAction": "Contenedor de charolas de pizza sucio/Bote de mezcla de harina",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": true,
        "resolvedDate": "2026-12-08",
        "notes": ""
      },
      "op-01": {
        "correctiveAction": "Falta horario publicado",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-15",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "op-02": {
        "correctiveAction": "Mesa de corte limpieza en parte de arriba",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": true,
        "resolvedDate": "2026-12-08",
        "notes": ""
      },
      "op-03": {
        "correctiveAction": "Limpieza en cable con harina alado de amasadora",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": true,
        "resolvedDate": "2026-12-08",
        "notes": ""
      },
      "op-14": {
        "correctiveAction": "Pantalla de capacitacion",
        "responsibleRole": "GERENTE",
        "urgency": "ALTA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": "Pdte"
      },
      "ad-04": {
        "correctiveAction": "Falta bitacoras de temperatura",
        "responsibleRole": "GERENTE",
        "urgency": "ALTA",
        "dueDate": "2026-12-10",
        "resolved": true,
        "resolvedDate": "2026-12-08",
        "notes": ""
      }
    }
  },
  {
    "id": "aud-mp-lindav-202612",
    "folio": "MP-2026-12-005",
    "branchId": "br-lindav",
    "auditDate": "2026-12-07",
    "auditorId": "usr-aud-erika",
    "auditorName": "Erika",
    "excelPct": 84.67,
    "excelResolvedCount": 0,
    "excelTotalActions": 12,
    "responses": {
      "im-01": {
        "score": 5,
        "observation": ""
      },
      "im-02": {
        "score": 5,
        "observation": ""
      },
      "im-03": {
        "score": 5,
        "observation": ""
      },
      "im-04": {
        "score": 5,
        "observation": ""
      },
      "im-05": {
        "score": 0,
        "observation": "Colocar banner",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-08"
      },
      "im-06": {
        "score": 0,
        "observation": "Barrer estacionamiento",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-08"
      },
      "im-07": {
        "score": 5,
        "observation": ""
      },
      "im-08": {
        "score": 5,
        "observation": ""
      },
      "im-09": {
        "score": 0,
        "observation": "Mostrador desordenado, limpiar barra amarilla",
        "responsibleRole": "CAJA",
        "dueDate": "2026-12-08"
      },
      "im-10": {
        "score": 5,
        "observation": ""
      },
      "im-11": {
        "score": 5,
        "observation": ""
      },
      "im-12": {
        "score": 5,
        "observation": ""
      },
      "im-13": {
        "score": 5,
        "observation": ""
      },
      "im-14": {
        "score": 5,
        "observation": ""
      },
      "im-15": {
        "score": 0,
        "observation": "Cajera sin uniforme (playera roja sin logo)",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-08"
      },
      "im-16": {
        "score": 0,
        "observation": "Limpiar piso del baño y accesorios",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-07"
      },
      "im-17": {
        "score": 5,
        "observation": ""
      },
      "im-18": {
        "score": 5,
        "observation": ""
      },
      "im-19": {
        "score": 5,
        "observation": ""
      },
      "im-20": {
        "score": 5,
        "observation": ""
      },
      "im-21": {
        "score": 5,
        "observation": ""
      },
      "im-22": {
        "score": 0,
        "observation": "Limpieza de empaques",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-07"
      },
      "im-23": {
        "score": 0,
        "observation": "Limpieza y mtto a rejillas de refri de ingredientes y masas",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-08"
      },
      "im-24": {
        "score": 5,
        "observation": ""
      },
      "im-25": {
        "score": 5,
        "observation": ""
      },
      "im-26": {
        "score": 5,
        "observation": ""
      },
      "im-27": {
        "score": 5,
        "observation": ""
      },
      "pr-01": {
        "score": 5,
        "observation": ""
      },
      "pr-02": {
        "score": 5,
        "observation": ""
      },
      "pr-03": {
        "score": 5,
        "observation": ""
      },
      "pr-04": {
        "score": 5,
        "observation": ""
      },
      "pr-05": {
        "score": 5,
        "observation": ""
      },
      "pr-06": {
        "score": 5,
        "observation": ""
      },
      "pr-07": {
        "score": 5,
        "observation": ""
      },
      "pr-08": {
        "score": 5,
        "observation": ""
      },
      "pr-09": {
        "score": 5,
        "observation": ""
      },
      "pr-10": {
        "score": 5,
        "observation": ""
      },
      "pr-11": {
        "score": 5,
        "observation": ""
      },
      "pr-12": {
        "score": 5,
        "observation": ""
      },
      "pr-13": {
        "score": 5,
        "observation": ""
      },
      "pr-14": {
        "score": 5,
        "observation": ""
      },
      "pr-15": {
        "score": 5,
        "observation": ""
      },
      "pr-16": {
        "score": 5,
        "observation": ""
      },
      "sv-01": {
        "score": 5,
        "observation": ""
      },
      "sv-02": {
        "score": 5,
        "observation": ""
      },
      "sv-03": {
        "score": 5,
        "observation": ""
      },
      "sv-04": {
        "score": 5,
        "observation": ""
      },
      "sv-05": {
        "score": 5,
        "observation": ""
      },
      "sv-06": {
        "score": 5,
        "observation": ""
      },
      "sv-07": {
        "score": 5,
        "observation": ""
      },
      "sv-08": {
        "score": 5,
        "observation": ""
      },
      "op-01": {
        "score": 0,
        "observation": "Sin horario de atención",
        "responsibleRole": "MKT",
        "dueDate": "2026-12-14"
      },
      "op-02": {
        "score": 5,
        "observation": ""
      },
      "op-03": {
        "score": 5,
        "observation": ""
      },
      "op-04": {
        "score": 5,
        "observation": ""
      },
      "op-05": {
        "score": 5,
        "observation": ""
      },
      "op-06": {
        "score": 5,
        "observation": ""
      },
      "op-07": {
        "score": 5,
        "observation": ""
      },
      "op-08": {
        "score": 5,
        "observation": ""
      },
      "op-09": {
        "score": 5,
        "observation": ""
      },
      "op-10": {
        "score": 5,
        "observation": ""
      },
      "op-11": {
        "score": 5,
        "observation": ""
      },
      "op-12": {
        "score": 5,
        "observation": ""
      },
      "op-13": {
        "score": 5,
        "observation": ""
      },
      "op-14": {
        "score": 0,
        "observation": "Pantalla apagada",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-14"
      },
      "op-15": {
        "score": 5,
        "observation": ""
      },
      "op-16": {
        "score": 5,
        "observation": ""
      },
      "op-17": {
        "score": 5,
        "observation": ""
      },
      "ad-01": {
        "score": 0,
        "observation": "Instalar lámpara anti mosquito",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-14"
      },
      "ad-02": {
        "score": 5,
        "observation": ""
      },
      "ad-03": {
        "score": 0,
        "observation": "Limpiar extintores",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-07"
      },
      "ad-04": {
        "score": 5,
        "observation": ""
      },
      "ad-05": {
        "score": 0,
        "observation": "Enviar venta diario",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-08"
      },
      "ad-06": {
        "score": 5,
        "observation": ""
      },
      "ad-07": {
        "score": 5,
        "observation": ""
      }
    },
    "actionOverrides": {
      "im-05": {
        "correctiveAction": "Colocar banner",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-08",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-06": {
        "correctiveAction": "Barrer estacionamiento",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-08",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-09": {
        "correctiveAction": "Mostrador desordenado, limpiar barra amarilla",
        "responsibleRole": "CAJA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-08",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-15": {
        "correctiveAction": "Cajera sin uniforme (playera roja sin logo)",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-08",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-16": {
        "correctiveAction": "Limpiar piso del baño y accesorios",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-07",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-22": {
        "correctiveAction": "Limpieza de empaques",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-07",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-23": {
        "correctiveAction": "Limpieza y mtto a rejillas de refri de ingredientes y masas",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-08",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "op-01": {
        "correctiveAction": "Sin horario de atención",
        "responsibleRole": "MKT",
        "urgency": "MEDIA",
        "dueDate": "2026-12-14",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "op-14": {
        "correctiveAction": "Pantalla apagada",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-14",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "ad-01": {
        "correctiveAction": "Instalar lámpara anti mosquito",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-14",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "ad-03": {
        "correctiveAction": "Limpiar extintores",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-07",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "ad-05": {
        "correctiveAction": "Enviar venta diario",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-08",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      }
    }
  },
  {
    "id": "aud-mp-lafe-202612",
    "folio": "MP-2026-12-006",
    "branchId": "br-lafe",
    "auditDate": "2026-12-09",
    "auditorId": "usr-aud-erika",
    "auditorName": "Erika",
    "excelPct": 84.5,
    "excelResolvedCount": 0,
    "excelTotalActions": 12,
    "responses": {
      "im-01": {
        "score": 5,
        "observation": ""
      },
      "im-02": {
        "score": 5,
        "observation": ""
      },
      "im-03": {
        "score": 5,
        "observation": ""
      },
      "im-04": {
        "score": 5,
        "observation": ""
      },
      "im-05": {
        "score": 5,
        "observation": ""
      },
      "im-06": {
        "score": "NA",
        "observation": ""
      },
      "im-07": {
        "score": 5,
        "observation": ""
      },
      "im-08": {
        "score": 5,
        "observation": ""
      },
      "im-09": {
        "score": 0,
        "observation": "Limpiar detrás de equipos de cómputo y barra roja",
        "responsibleRole": "CAJA",
        "dueDate": "2026-12-09"
      },
      "im-10": {
        "score": 5,
        "observation": ""
      },
      "im-11": {
        "score": 5,
        "observation": ""
      },
      "im-12": {
        "score": 5,
        "observation": ""
      },
      "im-13": {
        "score": 5,
        "observation": ""
      },
      "im-14": {
        "score": 5,
        "observation": ""
      },
      "im-15": {
        "score": 5,
        "observation": ""
      },
      "im-16": {
        "score": 5,
        "observation": ""
      },
      "im-17": {
        "score": 5,
        "observation": ""
      },
      "im-18": {
        "score": 5,
        "observation": ""
      },
      "im-19": {
        "score": 0,
        "observation": "Limpiar amasadora",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-09"
      },
      "im-20": {
        "score": 0,
        "observation": "Limpiar cortinas de rack",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-11"
      },
      "im-21": {
        "score": 5,
        "observation": ""
      },
      "im-22": {
        "score": 0,
        "observation": "Limpiar empaques",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-09"
      },
      "im-23": {
        "score": 0,
        "observation": "Limpiar puertas de refrigeradores",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-09"
      },
      "im-24": {
        "score": 0,
        "observation": "Limpieza de horno",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-10"
      },
      "im-25": {
        "score": 5,
        "observation": ""
      },
      "im-26": {
        "score": 0,
        "observation": "Limpiar horno de microondas",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-09"
      },
      "im-27": {
        "score": 5,
        "observation": ""
      },
      "pr-01": {
        "score": 5,
        "observation": ""
      },
      "pr-02": {
        "score": 5,
        "observation": ""
      },
      "pr-03": {
        "score": 5,
        "observation": ""
      },
      "pr-04": {
        "score": 5,
        "observation": ""
      },
      "pr-05": {
        "score": 5,
        "observation": ""
      },
      "pr-06": {
        "score": 5,
        "observation": ""
      },
      "pr-07": {
        "score": 5,
        "observation": ""
      },
      "pr-08": {
        "score": 5,
        "observation": ""
      },
      "pr-09": {
        "score": 5,
        "observation": ""
      },
      "pr-10": {
        "score": 5,
        "observation": ""
      },
      "pr-11": {
        "score": 5,
        "observation": ""
      },
      "pr-12": {
        "score": 5,
        "observation": ""
      },
      "pr-13": {
        "score": 5,
        "observation": ""
      },
      "pr-14": {
        "score": 5,
        "observation": ""
      },
      "pr-15": {
        "score": 5,
        "observation": ""
      },
      "pr-16": {
        "score": 5,
        "observation": ""
      },
      "sv-01": {
        "score": 5,
        "observation": ""
      },
      "sv-02": {
        "score": 5,
        "observation": ""
      },
      "sv-03": {
        "score": 5,
        "observation": ""
      },
      "sv-04": {
        "score": 5,
        "observation": ""
      },
      "sv-05": {
        "score": 5,
        "observation": ""
      },
      "sv-06": {
        "score": 5,
        "observation": ""
      },
      "sv-07": {
        "score": 5,
        "observation": ""
      },
      "sv-08": {
        "score": 5,
        "observation": ""
      },
      "op-01": {
        "score": 5,
        "observation": ""
      },
      "op-02": {
        "score": 5,
        "observation": ""
      },
      "op-03": {
        "score": 5,
        "observation": ""
      },
      "op-04": {
        "score": 5,
        "observation": ""
      },
      "op-05": {
        "score": 0,
        "observation": "Colocar insumos en empaques herméticos",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-10"
      },
      "op-06": {
        "score": 5,
        "observation": ""
      },
      "op-07": {
        "score": 5,
        "observation": ""
      },
      "op-08": {
        "score": 5,
        "observation": ""
      },
      "op-09": {
        "score": 5,
        "observation": ""
      },
      "op-10": {
        "score": 5,
        "observation": ""
      },
      "op-11": {
        "score": 5,
        "observation": ""
      },
      "op-12": {
        "score": 5,
        "observation": ""
      },
      "op-13": {
        "score": 0,
        "observation": "Limpieza mesa de corte",
        "responsibleRole": "CAJA",
        "dueDate": "2026-12-09"
      },
      "op-14": {
        "score": 0,
        "observation": "Pantalla de capacitación apagada",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-09"
      },
      "op-15": {
        "score": 5,
        "observation": ""
      },
      "op-16": {
        "score": 5,
        "observation": ""
      },
      "op-17": {
        "score": 5,
        "observation": ""
      },
      "ad-01": {
        "score": 5,
        "observation": ""
      },
      "ad-02": {
        "score": 0,
        "observation": "Completar capacitación 75%",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-10"
      },
      "ad-03": {
        "score": 0,
        "observation": "Quitar polvo sobre extintores",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-09"
      },
      "ad-04": {
        "score": 5,
        "observation": ""
      },
      "ad-05": {
        "score": 5,
        "observation": ""
      },
      "ad-06": {
        "score": 5,
        "observation": ""
      },
      "ad-07": {
        "score": 5,
        "observation": ""
      }
    },
    "actionOverrides": {
      "im-09": {
        "correctiveAction": "Limpiar detrás de equipos de cómputo y barra roja",
        "responsibleRole": "CAJA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-19": {
        "correctiveAction": "Limpiar amasadora",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-20": {
        "correctiveAction": "Limpiar cortinas de rack",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-11",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-22": {
        "correctiveAction": "Limpiar empaques",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-23": {
        "correctiveAction": "Limpiar puertas de refrigeradores",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-24": {
        "correctiveAction": "Limpieza de horno",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-10",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-26": {
        "correctiveAction": "Limpiar horno de microondas",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "op-05": {
        "correctiveAction": "Colocar insumos en empaques herméticos",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-10",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "op-13": {
        "correctiveAction": "Limpieza mesa de corte",
        "responsibleRole": "CAJA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "op-14": {
        "correctiveAction": "Pantalla de capacitación apagada",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "ad-02": {
        "correctiveAction": "Completar capacitación 75%",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-10",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "ad-03": {
        "correctiveAction": "Quitar polvo sobre extintores",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      }
    }
  },
  {
    "id": "aud-mp-salinasv-202612",
    "folio": "MP-2026-12-007",
    "branchId": "br-salinasv",
    "auditDate": "2026-12-08",
    "auditorId": "usr-aud-nestor",
    "auditorName": "Néstor",
    "excelPct": 82.84,
    "excelResolvedCount": 4,
    "excelTotalActions": 11,
    "responses": {
      "im-01": {
        "score": 5,
        "observation": ""
      },
      "im-02": {
        "score": 5,
        "observation": ""
      },
      "im-03": {
        "score": 0,
        "observation": "Limpieza puerta de entrada y parte lateral muy empolvada",
        "responsibleRole": "CAJA",
        "dueDate": "2026-12-10"
      },
      "im-04": {
        "score": 5,
        "observation": ""
      },
      "im-05": {
        "score": 5,
        "observation": ""
      },
      "im-06": {
        "score": 5,
        "observation": ""
      },
      "im-07": {
        "score": 5,
        "observation": ""
      },
      "im-08": {
        "score": 5,
        "observation": ""
      },
      "im-09": {
        "score": 5,
        "observation": ""
      },
      "im-10": {
        "score": 5,
        "observation": ""
      },
      "im-11": {
        "score": 5,
        "observation": ""
      },
      "im-12": {
        "score": 5,
        "observation": ""
      },
      "im-13": {
        "score": 0,
        "observation": "Foco fundido area de juegos de niños",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-22"
      },
      "im-14": {
        "score": 5,
        "observation": ""
      },
      "im-15": {
        "score": 5,
        "observation": ""
      },
      "im-16": {
        "score": 5,
        "observation": ""
      },
      "im-17": {
        "score": 5,
        "observation": ""
      },
      "im-18": {
        "score": 5,
        "observation": ""
      },
      "im-19": {
        "score": 5,
        "observation": ""
      },
      "im-20": {
        "score": 0,
        "observation": "Limpieza parte baja de piso",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-09"
      },
      "im-21": {
        "score": 5,
        "observation": ""
      },
      "im-22": {
        "score": 0,
        "observation": "Empaques dañados",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-22"
      },
      "im-23": {
        "score": 5,
        "observation": ""
      },
      "im-24": {
        "score": 0,
        "observation": "Limpieza de horno areas accesibles de limpiar",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-10"
      },
      "im-25": {
        "score": 5,
        "observation": ""
      },
      "im-26": {
        "score": 5,
        "observation": ""
      },
      "im-27": {
        "score": 0,
        "observation": "Tarja de utensilios limpieza",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-09"
      },
      "pr-01": {
        "score": 5,
        "observation": ""
      },
      "pr-02": {
        "score": 0,
        "observation": "Palanganas sucias con alimento nuevo",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-09"
      },
      "pr-03": {
        "score": 0,
        "observation": "Mal rolado dar seguimiento a entrenamiento",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-09"
      },
      "pr-04": {
        "score": 5,
        "observation": ""
      },
      "pr-05": {
        "score": 5,
        "observation": ""
      },
      "pr-06": {
        "score": 5,
        "observation": ""
      },
      "pr-07": {
        "score": 5,
        "observation": ""
      },
      "pr-08": {
        "score": 5,
        "observation": ""
      },
      "pr-09": {
        "score": "NA",
        "observation": ""
      },
      "pr-10": {
        "score": 5,
        "observation": ""
      },
      "pr-11": {
        "score": 5,
        "observation": ""
      },
      "pr-12": {
        "score": 5,
        "observation": ""
      },
      "pr-13": {
        "score": 5,
        "observation": ""
      },
      "pr-14": {
        "score": 5,
        "observation": ""
      },
      "pr-15": {
        "score": 5,
        "observation": ""
      },
      "pr-16": {
        "score": 5,
        "observation": ""
      },
      "sv-01": {
        "score": 5,
        "observation": ""
      },
      "sv-02": {
        "score": 5,
        "observation": ""
      },
      "sv-03": {
        "score": 5,
        "observation": ""
      },
      "sv-04": {
        "score": 5,
        "observation": ""
      },
      "sv-05": {
        "score": 5,
        "observation": ""
      },
      "sv-06": {
        "score": 5,
        "observation": ""
      },
      "sv-07": {
        "score": 5,
        "observation": ""
      },
      "sv-08": {
        "score": 5,
        "observation": ""
      },
      "op-01": {
        "score": 5,
        "observation": ""
      },
      "op-02": {
        "score": 5,
        "observation": ""
      },
      "op-03": {
        "score": 5,
        "observation": ""
      },
      "op-04": {
        "score": 5,
        "observation": ""
      },
      "op-05": {
        "score": 5,
        "observation": ""
      },
      "op-06": {
        "score": 5,
        "observation": ""
      },
      "op-07": {
        "score": 5,
        "observation": ""
      },
      "op-08": {
        "score": 5,
        "observation": ""
      },
      "op-09": {
        "score": 5,
        "observation": ""
      },
      "op-10": {
        "score": 5,
        "observation": ""
      },
      "op-11": {
        "score": 5,
        "observation": ""
      },
      "op-12": {
        "score": 5,
        "observation": ""
      },
      "op-13": {
        "score": 5,
        "observation": ""
      },
      "op-14": {
        "score": 0,
        "observation": "Pantalla de capacitacion apagada",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-09"
      },
      "op-15": {
        "score": 5,
        "observation": "0.31940000000000002"
      },
      "op-16": {
        "score": 5,
        "observation": ""
      },
      "op-17": {
        "score": 5,
        "observation": ""
      },
      "ad-01": {
        "score": 5,
        "observation": ""
      },
      "ad-02": {
        "score": 5,
        "observation": "24% dar seguimiento"
      },
      "ad-03": {
        "score": 0,
        "observation": "Sistema de alarma antihumo",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-12"
      },
      "ad-04": {
        "score": 0,
        "observation": "Pendientes por realizar",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-09"
      },
      "ad-05": {
        "score": 5,
        "observation": ""
      },
      "ad-06": {
        "score": 5,
        "observation": ""
      },
      "ad-07": {
        "score": 0,
        "observation": "No se mando dentro del tiempo asignado",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-22"
      }
    },
    "actionOverrides": {
      "im-03": {
        "correctiveAction": "Limpieza puerta de entrada y parte lateral muy empolvada",
        "responsibleRole": "CAJA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-10",
        "resolved": true,
        "resolvedDate": "2026-12-08",
        "notes": ""
      },
      "im-13": {
        "correctiveAction": "Foco fundido area de juegos de niños",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-22",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-20": {
        "correctiveAction": "Limpieza parte baja de piso",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-22": {
        "correctiveAction": "Empaques dañados",
        "responsibleRole": "GERENTE",
        "urgency": "ALTA",
        "dueDate": "2026-12-22",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-24": {
        "correctiveAction": "Limpieza de horno areas accesibles de limpiar",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-10",
        "resolved": true,
        "resolvedDate": "2026-12-08",
        "notes": ""
      },
      "im-27": {
        "correctiveAction": "Tarja de utensilios limpieza",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": true,
        "resolvedDate": "2026-11-08",
        "notes": ""
      },
      "pr-02": {
        "correctiveAction": "Palanganas sucias con alimento nuevo",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "pr-03": {
        "correctiveAction": "Mal rolado dar seguimiento a entrenamiento",
        "responsibleRole": "COCINA",
        "urgency": "ALTA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "op-14": {
        "correctiveAction": "Pantalla de capacitacion apagada",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": true,
        "resolvedDate": "2026-12-08",
        "notes": ""
      },
      "ad-03": {
        "correctiveAction": "Sistema de alarma antihumo",
        "responsibleRole": "GERENTE",
        "urgency": "ALTA",
        "dueDate": "2026-12-12",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "ad-04": {
        "correctiveAction": "Pendientes por realizar",
        "responsibleRole": "GERENTE",
        "urgency": "ALTA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "ad-07": {
        "correctiveAction": "No se mando dentro del tiempo asignado",
        "responsibleRole": "GERENTE",
        "urgency": "ALTA",
        "dueDate": "2026-12-22",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      }
    }
  },
  {
    "id": "aud-mp-santar-202612",
    "folio": "MP-2026-12-008",
    "branchId": "br-santar",
    "auditDate": "2026-12-07",
    "auditorId": "usr-aud-nestor",
    "auditorName": "Néstor",
    "excelPct": 80.25,
    "excelResolvedCount": 7,
    "excelTotalActions": 14,
    "responses": {
      "im-01": {
        "score": "NA",
        "observation": ""
      },
      "im-02": {
        "score": 0,
        "observation": "Letrero Mutch Dañado",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-21"
      },
      "im-03": {
        "score": "NA",
        "observation": ""
      },
      "im-04": {
        "score": "NA",
        "observation": ""
      },
      "im-05": {
        "score": 5,
        "observation": ""
      },
      "im-06": {
        "score": "NA",
        "observation": ""
      },
      "im-07": {
        "score": 5,
        "observation": ""
      },
      "im-08": {
        "score": 5,
        "observation": ""
      },
      "im-09": {
        "score": 5,
        "observation": ""
      },
      "im-10": {
        "score": "NA",
        "observation": ""
      },
      "im-11": {
        "score": 5,
        "observation": ""
      },
      "im-12": {
        "score": 0,
        "observation": "Bote tapa de cocina sucia",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-08"
      },
      "im-13": {
        "score": 5,
        "observation": ""
      },
      "im-14": {
        "score": 5,
        "observation": ""
      },
      "im-15": {
        "score": 5,
        "observation": ""
      },
      "im-16": {
        "score": "NA",
        "observation": ""
      },
      "im-17": {
        "score": "NA",
        "observation": ""
      },
      "im-18": {
        "score": "NA",
        "observation": ""
      },
      "im-19": {
        "score": 5,
        "observation": "Visita jueves"
      },
      "im-20": {
        "score": 0,
        "observation": "Limpieza a rack de rolado",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-10"
      },
      "im-21": {
        "score": 5,
        "observation": ""
      },
      "im-22": {
        "score": 0,
        "observation": "Limpieza de empaques y reportar dañados /Ventila de refrigerador",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-21"
      },
      "im-23": {
        "score": 5,
        "observation": ""
      },
      "im-24": {
        "score": 0,
        "observation": "Limpieza area que se pueden limpiar/ Microondas",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-08"
      },
      "im-25": {
        "score": 5,
        "observation": ""
      },
      "im-26": {
        "score": 0,
        "observation": "Contenedor negro de moldes de pizza",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-08"
      },
      "im-27": {
        "score": 0,
        "observation": "Limpieza de tarja y area de trapeadores",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-09"
      },
      "pr-01": {
        "score": 5,
        "observation": ""
      },
      "pr-02": {
        "score": 0,
        "observation": "Falta identificar palanganas",
        "responsibleRole": "COCINA",
        "dueDate": "2026-12-08"
      },
      "pr-03": {
        "score": 5,
        "observation": ""
      },
      "pr-04": {
        "score": 5,
        "observation": ""
      },
      "pr-05": {
        "score": 5,
        "observation": ""
      },
      "pr-06": {
        "score": 5,
        "observation": ""
      },
      "pr-07": {
        "score": 5,
        "observation": ""
      },
      "pr-08": {
        "score": 5,
        "observation": ""
      },
      "pr-09": {
        "score": "NA",
        "observation": ""
      },
      "pr-10": {
        "score": 5,
        "observation": ""
      },
      "pr-11": {
        "score": 5,
        "observation": ""
      },
      "pr-12": {
        "score": 5,
        "observation": ""
      },
      "pr-13": {
        "score": 5,
        "observation": ""
      },
      "pr-14": {
        "score": 5,
        "observation": ""
      },
      "pr-15": {
        "score": 5,
        "observation": ""
      },
      "pr-16": {
        "score": 0,
        "observation": "Sin queso orilla",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-09"
      },
      "sv-01": {
        "score": 5,
        "observation": ""
      },
      "sv-02": {
        "score": 5,
        "observation": ""
      },
      "sv-03": {
        "score": 5,
        "observation": ""
      },
      "sv-04": {
        "score": 5,
        "observation": ""
      },
      "sv-05": {
        "score": 5,
        "observation": ""
      },
      "sv-06": {
        "score": 5,
        "observation": ""
      },
      "sv-07": {
        "score": 5,
        "observation": ""
      },
      "sv-08": {
        "score": 5,
        "observation": ""
      },
      "op-01": {
        "score": 5,
        "observation": ""
      },
      "op-02": {
        "score": 5,
        "observation": ""
      },
      "op-03": {
        "score": 5,
        "observation": ""
      },
      "op-04": {
        "score": 5,
        "observation": ""
      },
      "op-05": {
        "score": 5,
        "observation": ""
      },
      "op-06": {
        "score": 5,
        "observation": ""
      },
      "op-07": {
        "score": 5,
        "observation": ""
      },
      "op-08": {
        "score": 0,
        "observation": "Sin archivos realizado",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-09"
      },
      "op-09": {
        "score": 5,
        "observation": ""
      },
      "op-10": {
        "score": 5,
        "observation": ""
      },
      "op-11": {
        "score": 5,
        "observation": ""
      },
      "op-12": {
        "score": 5,
        "observation": ""
      },
      "op-13": {
        "score": 5,
        "observation": ""
      },
      "op-14": {
        "score": 0,
        "observation": "Pantalla de capacitacion apagada",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-11-09"
      },
      "op-15": {
        "score": 5,
        "observation": ""
      },
      "op-16": {
        "score": 5,
        "observation": "Evidencia Foto"
      },
      "op-17": {
        "score": 5,
        "observation": ""
      },
      "ad-01": {
        "score": 5,
        "observation": ""
      },
      "ad-02": {
        "score": 5,
        "observation": "Dar seguimiento 25%"
      },
      "ad-03": {
        "score": 5,
        "observation": ""
      },
      "ad-04": {
        "score": 0,
        "observation": "Noviembre sin temperatura y hasta 4 de diciembre cloro",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-08"
      },
      "ad-05": {
        "score": 5,
        "observation": ""
      },
      "ad-06": {
        "score": 5,
        "observation": ""
      },
      "ad-07": {
        "score": 0,
        "observation": "No se mando a tiempo",
        "responsibleRole": "GERENTE",
        "dueDate": "2026-12-21"
      }
    },
    "actionOverrides": {
      "im-02": {
        "correctiveAction": "Letrero Mutch Dañado",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-21",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-12": {
        "correctiveAction": "Bote tapa de cocina sucia",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-08",
        "resolved": true,
        "resolvedDate": "2026-12-08",
        "notes": ""
      },
      "im-20": {
        "correctiveAction": "Limpieza a rack de rolado",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-10",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "im-22": {
        "correctiveAction": "Limpieza de empaques y reportar dañados /Ventila de refrigerador",
        "responsibleRole": "COCINA",
        "urgency": "ALTA",
        "dueDate": "2026-12-21",
        "resolved": true,
        "resolvedDate": "2026-12-08",
        "notes": "Mtto"
      },
      "im-24": {
        "correctiveAction": "Limpieza area que se pueden limpiar/ Microondas",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-08",
        "resolved": true,
        "resolvedDate": "2026-12-08",
        "notes": "Horno Falta"
      },
      "im-26": {
        "correctiveAction": "Contenedor negro de moldes de pizza",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-08",
        "resolved": true,
        "resolvedDate": "2026-12-08",
        "notes": ""
      },
      "im-27": {
        "correctiveAction": "Limpieza de tarja y area de trapeadores",
        "responsibleRole": "COCINA",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": true,
        "resolvedDate": "2026-12-08",
        "notes": ""
      },
      "pr-02": {
        "correctiveAction": "Falta identificar palanganas",
        "responsibleRole": "COCINA",
        "urgency": "ALTA",
        "dueDate": "2026-12-08",
        "resolved": true,
        "resolvedDate": "2026-12-08",
        "notes": ""
      },
      "pr-16": {
        "correctiveAction": "Sin queso orilla",
        "responsibleRole": "GERENTE",
        "urgency": "ALTA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "op-08": {
        "correctiveAction": "Sin archivos realizado",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "op-14": {
        "correctiveAction": "Pantalla de capacitacion apagada",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-11-09",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      },
      "ad-04": {
        "correctiveAction": "Noviembre sin temperatura y hasta 4 de diciembre cloro",
        "responsibleRole": "GERENTE",
        "urgency": "ALTA",
        "dueDate": "2026-12-08",
        "resolved": true,
        "resolvedDate": "2026-12-08",
        "notes": ""
      },
      "ad-07": {
        "correctiveAction": "No se mando a tiempo",
        "responsibleRole": "GERENTE",
        "urgency": "MEDIA",
        "dueDate": "2026-12-21",
        "resolved": false,
        "resolvedDate": null,
        "notes": ""
      }
    }
  }
]
