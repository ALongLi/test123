export const mockdata={
	"conditions": [{
			"conditions": [{
					"id": "node_0607246A",
					"leftValue": "lxy_rule",
					"leftType": "FEATURE",
					"operator": "eq",
					"rightValue": "aa"
				}, {
					"id": "node_48FB6C8C",
					"leftValue": "ztyx_0001",
					"leftType": "FEATURE",
					"operator": "eq",
					"rightValue": "qq"
				}
			],
			"logical": "OR",
			"type": "CASCADE",
			"id": "node_EF18976C",
			"alias": "11"
		}, {
			"logical": "OR",
			"type": "CASCADE",
			"id": "node_97E4898E",
			"conditions": [{
					"id": "node_4914E78F",
					"leftValue": "ztyx001",
					"leftType": "FEATURE",
					"operator": "eq",
					"rightValue": "true"
				}
			],
			"alias": "22"
		}
	],
	"logical": "AND",
	"type": "DESCRIPTION"
}
