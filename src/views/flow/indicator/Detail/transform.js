import { generateid } from '@/components/AndOr/utility'
import { getData, subtrfixGraphData } from '@/components/Graph2/util'

const data = {
  edges: [
    {
      shape: 'edge',
      defaultLabel: {
        markup: {
          tagName: 'foreignObject',
          selector: 'fo',
          children: [
            {
              ns: 'http://www.w3.org/1999/xhtml',
              tagName: 'body',
              selector: 'foBody',
              attrs: {
                xmlns: 'http://www.w3.org/1999/xhtml',
              },
              style: {
                width: '100%',
                height: '100%',
                background: 'transparent',
              },
              children: [
                {
                  tagName: 'div',
                  selector: 'foContent',
                  style: {
                    width: '100%',
                    height: '100%',
                  },
                },
              ],
            },
          ],
        },
        attrs: {
          fo: {
            x: 0,
            y: -15,
          },
        },
      },
      data: {
        level: 1,
        lineStroke: '#E9E9E9',
      },
      labels: [
        {
          attrs: {
            fo: {
              x: 0,
              y: -15,
              width: 120,
              height: 1,
              overflow: 'visible',
            },
          },
          position: {
            distance: -20,
            offset: {
              x: -60,
            },
          },
        },
      ],
      id: '9aa55e03-caa2-4316-99d6-cb33b08dafc6',
      zIndex: 2,
      source: {
        cell: 'start',
        port: 'OUT',
      },
      target: {
        cell: '88f9297b-94e3-4364-9a1f-80511bc9ea60',
        port: 'IN',
      },
      tools: {
        items: [],
        name: null,
      },
    },
    {
      shape: 'edge',
      defaultLabel: {
        markup: {
          tagName: 'foreignObject',
          selector: 'fo',
          children: [
            {
              ns: 'http://www.w3.org/1999/xhtml',
              tagName: 'body',
              selector: 'foBody',
              attrs: {
                xmlns: 'http://www.w3.org/1999/xhtml',
              },
              style: {
                width: '100%',
                height: '100%',
                background: 'transparent',
              },
              children: [
                {
                  tagName: 'div',
                  selector: 'foContent',
                  style: {
                    width: '100%',
                    height: '100%',
                  },
                },
              ],
            },
          ],
        },
        attrs: {
          fo: {
            x: 0,
            y: -15,
          },
        },
      },
      data: {
        lineStroke: '#E9E9E9',
      },
      labels: [
        {
          attrs: {
            fo: {
              x: 0,
              y: -15,
              width: 120,
              height: 1,
              overflow: 'visible',
            },
          },
          position: {
            distance: -20,
            offset: {
              x: -60,
            },
          },
        },
      ],
      id: 'cfdb9f45-fdf5-4ce0-a8fe-b2bad7b43c93',
      zIndex: 3,
      source: {
        cell: 'start',
        port: 'OUT',
      },
      target: {
        cell: '40fd85ed-d197-4443-a15b-843324c11691',
        port: 'IN',
      },
    },
    {
      shape: 'edge',
      defaultLabel: {
        markup: {
          tagName: 'foreignObject',
          selector: 'fo',
          children: [
            {
              ns: 'http://www.w3.org/1999/xhtml',
              tagName: 'body',
              selector: 'foBody',
              attrs: {
                xmlns: 'http://www.w3.org/1999/xhtml',
              },
              style: {
                width: '100%',
                height: '100%',
                background: 'transparent',
              },
              children: [
                {
                  tagName: 'div',
                  selector: 'foContent',
                  style: {
                    width: '100%',
                    height: '100%',
                  },
                },
              ],
            },
          ],
        },
        attrs: {
          fo: {
            x: 0,
            y: -15,
          },
        },
      },
      data: {
        level: 1,
        lineStroke: '#E9E9E9',
      },
      labels: [
        {
          attrs: {
            fo: {
              x: 0,
              y: -15,
              width: 120,
              height: 1,
              overflow: 'visible',
            },
          },
          position: {
            distance: -20,
            offset: {
              x: -60,
            },
          },
        },
      ],
      id: '07c4e808-9f14-4145-b2f6-5cf49464e0d2',
      zIndex: 4,
      source: {
        cell: '88f9297b-94e3-4364-9a1f-80511bc9ea60',
        port: 'OUT',
      },
      target: {
        cell: 'b9f51230-f7a3-4360-bf1b-ecd5637a6a6a',
        port: 'IN',
      },
      tools: {
        items: [],
        name: null,
      },
    },
    {
      shape: 'edge',
      defaultLabel: {
        markup: {
          tagName: 'foreignObject',
          selector: 'fo',
          children: [
            {
              ns: 'http://www.w3.org/1999/xhtml',
              tagName: 'body',
              selector: 'foBody',
              attrs: {
                xmlns: 'http://www.w3.org/1999/xhtml',
              },
              style: {
                width: '100%',
                height: '100%',
                background: 'transparent',
              },
              children: [
                {
                  tagName: 'div',
                  selector: 'foContent',
                  style: {
                    width: '100%',
                    height: '100%',
                  },
                },
              ],
            },
          ],
        },
        attrs: {
          fo: {
            x: 0,
            y: -15,
          },
        },
      },
      data: {
        lineStroke: '#E9E9E9',
      },
      labels: [
        {
          attrs: {
            fo: {
              x: 0,
              y: -15,
              width: 120,
              height: 1,
              overflow: 'visible',
            },
          },
          position: {
            distance: -20,
            offset: {
              x: -60,
            },
          },
        },
      ],
      id: 'e1542e4f-b15d-4a05-960c-b1adcee4b8a9',
      zIndex: 5,
      source: {
        cell: '88f9297b-94e3-4364-9a1f-80511bc9ea60',
        port: 'OUT',
      },
      target: {
        cell: 'c684bcad-cd6f-4bef-a1f6-c75b59f1edeb',
        port: 'IN',
      },
    },
    {
      shape: 'edge',
      defaultLabel: {
        markup: {
          tagName: 'foreignObject',
          selector: 'fo',
          children: [
            {
              ns: 'http://www.w3.org/1999/xhtml',
              tagName: 'body',
              selector: 'foBody',
              attrs: {
                xmlns: 'http://www.w3.org/1999/xhtml',
              },
              style: {
                width: '100%',
                height: '100%',
                background: 'transparent',
              },
              children: [
                {
                  tagName: 'div',
                  selector: 'foContent',
                  style: {
                    width: '100%',
                    height: '100%',
                  },
                },
              ],
            },
          ],
        },
        attrs: {
          fo: {
            x: 0,
            y: -15,
          },
        },
      },
      data: {
        lineStroke: '#E9E9E9',
      },
      labels: [
        {
          attrs: {
            fo: {
              x: 0,
              y: -15,
              width: 120,
              height: 1,
              overflow: 'visible',
            },
          },
          position: {
            distance: -20,
            offset: {
              x: -60,
            },
          },
        },
      ],
      id: 'e9032299-3eae-4f64-9783-805afdcc5e17',
      zIndex: 6,
      source: {
        cell: 'b9f51230-f7a3-4360-bf1b-ecd5637a6a6a',
        port: 'OUT',
      },
      target: {
        cell: 'c6a5c7cc-1909-41f4-aa90-79901b08894a',
        port: 'IN',
      },
      tools: {
        items: [],
        name: null,
      },
    },
    {
      shape: 'edge',
      defaultLabel: {
        markup: {
          tagName: 'foreignObject',
          selector: 'fo',
          children: [
            {
              ns: 'http://www.w3.org/1999/xhtml',
              tagName: 'body',
              selector: 'foBody',
              attrs: {
                xmlns: 'http://www.w3.org/1999/xhtml',
              },
              style: {
                width: '100%',
                height: '100%',
                background: 'transparent',
              },
              children: [
                {
                  tagName: 'div',
                  selector: 'foContent',
                  style: {
                    width: '100%',
                    height: '100%',
                  },
                },
              ],
            },
          ],
        },
        attrs: {
          fo: {
            x: 0,
            y: -15,
          },
        },
      },
      data: {
        lineStroke: '#E9E9E9',
      },
      labels: [
        {
          attrs: {
            fo: {
              x: 0,
              y: -15,
              width: 120,
              height: 1,
              overflow: 'visible',
            },
          },
          position: {
            distance: -20,
            offset: {
              x: -60,
            },
          },
        },
      ],
      id: '2a60aaba-33ee-4162-a28c-da5f951f054f',
      zIndex: 7,
      source: {
        cell: 'c684bcad-cd6f-4bef-a1f6-c75b59f1edeb',
        port: 'OUT',
      },
      target: {
        cell: '40e3ba33-9642-4155-ae62-e7c3b9df7a96',
        port: 'IN',
      },
      tools: {
        items: [],
        name: null,
      },
    },
    {
      shape: 'edge',
      defaultLabel: {
        markup: {
          tagName: 'foreignObject',
          selector: 'fo',
          children: [
            {
              ns: 'http://www.w3.org/1999/xhtml',
              tagName: 'body',
              selector: 'foBody',
              attrs: {
                xmlns: 'http://www.w3.org/1999/xhtml',
              },
              style: {
                width: '100%',
                height: '100%',
                background: 'transparent',
              },
              children: [
                {
                  tagName: 'div',
                  selector: 'foContent',
                  style: {
                    width: '100%',
                    height: '100%',
                  },
                },
              ],
            },
          ],
        },
        attrs: {
          fo: {
            x: 0,
            y: -15,
          },
        },
      },
      data: {
        lineStroke: '#E9E9E9',
      },
      labels: [
        {
          attrs: {
            fo: {
              x: 0,
              y: -15,
              width: 120,
              height: 1,
              overflow: 'visible',
            },
          },
          position: {
            distance: -20,
            offset: {
              x: -60,
            },
          },
        },
      ],
      id: 'e0532b9a-83f8-491f-b8f1-e6230340e15a',
      zIndex: 8,
      source: {
        cell: '40fd85ed-d197-4443-a15b-843324c11691',
        port: 'OUT',
      },
      target: {
        cell: '40e3ba33-9642-4155-ae62-e7c3b9df7a96',
        port: 'IN',
      },
      tools: {
        items: [],
        name: null,
      },
    },
  ],
  nodes: [
    {
      position: {
        x: 712.5,
        y: 30,
      },
      size: {
        width: 178,
        height: 36,
      },
      view: 'react-shape-view',
      shape: 'RECTANGLE_NODE',
      zIndex: 1,
      data: {
        nodeData: {
          type: 'START',
          name: '开始',
          isHighLight: false,
        },
        busiData: {},
      },
      ports: {
        groups: {
          IN: {
            position: 'top',
            attrs: {
              circle: {
                r: 4,
                magnet: 'passive',
                stroke: '#5F95FF',
                strokeWidth: 1,
                fill: '#fff',
              },
            },
          },
          OUT: {
            position: 'bottom',
            attrs: {
              circle: {
                r: 4,
                magnet: true,
                stroke: '#5F95FF',
                strokeWidth: 1,
                fill: '#fff',
              },
            },
          },
        },
        items: [
          {
            id: 'IN',
            group: 'IN',
          },
          {
            id: 'OUT',
            group: 'OUT',
          },
        ],
      },
      id: 'start',
      tools: {
        items: [
          {
            name: 'button',
            args: {
              markup: [
                {
                  tagName: 'foreignObject',
                  attrs: {
                    y: -20,
                    x: 158,
                    width: 1,
                    height: 1,
                    nodeToolForeignObjectId: 'start',
                    overflow: 'hidden',
                  },
                  children: [
                    {
                      tagName: 'body',
                      ns: 'http://www.w3.org/1999/xhtml',
                      attrs: {
                        xmlns: 'http://www.w3.org/1999/xhtml',
                        style: 'width: 100%; height: 100%; background: transparent;',
                      },
                      children: [
                        {
                          tagName: 'div',
                          className: 'node-menu',
                          attrs: {
                            id: 'start',
                            style: 'width: 0; height: 0;',
                          },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          },
        ],
        name: null,
      },
    },
    {
      position: {
        x: 534,
        y: 144,
      },
      size: {
        width: 178,
        height: 36,
      },
      view: 'react-shape-view',
      shape: 'RECTANGLE_NODE',
      zIndex: 1,
      data: {
        nodeData: {
          type: 'ROUTE',
          name: '路由',
          isHighLight: false,
        },
        busiData: {
          name: 'RO_1703761078481',
          nodeType: 'routeNode',
          desc: 'rd1',
          edges: [
            {
              edgeId: '07c4e808-9f14-4145-b2f6-5cf49464e0d2',
              sourceNodeId: 'RO_1703761078481',
              targetNodeId: 'RO_1703761092038',
            },
            {
              edgeId: 'e1542e4f-b15d-4a05-960c-b1adcee4b8a9',
              sourceNodeId: 'RO_1703761078481',
              targetNodeId: 'RT_1703761279884_4',
            },
          ],
          expression:
            '{"conditions":[{"conditions":[{"id":"node_FC496EA6","leftValue":"ywf_function_test05","leftType":"FEATURE","operator":"gt","rightValue":"1212"}],"logical":"OR","type":"CASCADE","id":"node_882C8E6A"}],"logical":"AND","type":"DESCRIPTION"}',
          expressionJson:
            '{"conditions":[{"conditions":[{"id":"node_FC496EA6","leftValue":"ywf_function_test05","leftType":"FEATURE","operator":"gt","rightValue":"1212"}],"logical":"OR","type":"CASCADE","id":"node_882C8E6A"}],"logical":"AND","type":"DESCRIPTION"}',
        },
      },
      ports: {
        groups: {
          IN: {
            position: 'top',
            attrs: {
              circle: {
                r: 4,
                magnet: 'passive',
                stroke: '#5F95FF',
                strokeWidth: 1,
                fill: '#fff',
              },
            },
          },
          OUT: {
            position: 'bottom',
            attrs: {
              circle: {
                r: 4,
                magnet: true,
                stroke: '#5F95FF',
                strokeWidth: 1,
                fill: '#fff',
              },
            },
          },
        },
        items: [
          {
            id: 'IN',
            group: 'IN',
          },
          {
            id: 'OUT',
            group: 'OUT',
          },
        ],
      },
      id: '88f9297b-94e3-4364-9a1f-80511bc9ea60',
      tools: {
        items: [
          {
            name: 'button',
            args: {
              markup: [
                {
                  tagName: 'foreignObject',
                  attrs: {
                    y: -20,
                    x: 158,
                    width: 1,
                    height: 1,
                    nodeToolForeignObjectId: '88f9297b-94e3-4364-9a1f-80511bc9ea60',
                    overflow: 'hidden',
                  },
                  children: [
                    {
                      tagName: 'body',
                      ns: 'http://www.w3.org/1999/xhtml',
                      attrs: {
                        xmlns: 'http://www.w3.org/1999/xhtml',
                        style: 'width: 100%; height: 100%; background: transparent;',
                      },
                      children: [
                        {
                          tagName: 'div',
                          className: 'node-menu',
                          attrs: {
                            id: '88f9297b-94e3-4364-9a1f-80511bc9ea60',
                            style: 'width: 0; height: 0;',
                          },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          },
        ],
        name: null,
      },
    },
    {
      position: {
        x: 891,
        y: 144,
      },
      size: {
        width: 178,
        height: 36,
      },
      view: 'react-shape-view',
      shape: 'RECTANGLE_NODE',
      zIndex: 1,
      data: {
        nodeData: {
          type: 'ROUTE_DEFAULT',
          name: 'default',
          isHighLight: false,
        },
        busiData: {
          name: 'RT_1703761279883_2',
          desc: 'default',
          expressionJson: '',
        },
      },
      ports: {
        groups: {
          IN: {
            position: 'top',
            attrs: {
              circle: {
                r: 4,
                magnet: 'passive',
                stroke: '#5F95FF',
                strokeWidth: 1,
                fill: '#fff',
              },
            },
          },
          OUT: {
            position: 'bottom',
            attrs: {
              circle: {
                r: 4,
                magnet: true,
                stroke: '#5F95FF',
                strokeWidth: 1,
                fill: '#fff',
              },
            },
          },
        },
        items: [
          {
            id: 'IN',
            group: 'IN',
          },
          {
            id: 'OUT',
            group: 'OUT',
          },
        ],
      },
      id: '40fd85ed-d197-4443-a15b-843324c11691',
      tools: {
        items: [
          {
            name: 'button',
            args: {
              markup: [
                {
                  tagName: 'foreignObject',
                  attrs: {
                    y: -20,
                    x: 158,
                    width: 1,
                    height: 1,
                    nodeToolForeignObjectId: '40fd85ed-d197-4443-a15b-843324c11691',
                    overflow: 'hidden',
                  },
                  children: [
                    {
                      tagName: 'body',
                      ns: 'http://www.w3.org/1999/xhtml',
                      attrs: {
                        xmlns: 'http://www.w3.org/1999/xhtml',
                        style: 'width: 100%; height: 100%; background: transparent;',
                      },
                      children: [
                        {
                          tagName: 'div',
                          className: 'node-menu',
                          attrs: {
                            id: '40fd85ed-d197-4443-a15b-843324c11691',
                            style: 'width: 0; height: 0;',
                          },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          },
        ],
        name: null,
      },
    },
    {
      position: {
        x: 415,
        y: 258,
      },
      size: {
        width: 178,
        height: 36,
      },
      view: 'react-shape-view',
      shape: 'RECTANGLE_NODE',
      zIndex: 1,
      data: {
        nodeData: {
          type: 'ROUTE',
          name: '路由',
          isHighLight: false,
        },
        busiData: {
          name: 'RO_1703761092038',
          nodeType: 'routeNode',
          desc: 'rd2',
          edges: [
            {
              edgeId: 'e9032299-3eae-4f64-9783-805afdcc5e17',
              sourceNodeId: 'RO_1703761092038',
              targetNodeId: 'AS_1703761144534',
            },
          ],
          expression:
            '{"conditions":[{"conditions":[{"id":"node_8BC9114B","leftValue":"ywf_function_test05","leftType":"FEATURE","operator":"eq","rightValue":"232"}],"logical":"OR","type":"CASCADE","id":"node_2D89E174"}],"logical":"AND","type":"DESCRIPTION"}',
          expressionJson:
            '{"conditions":[{"conditions":[{"id":"node_8BC9114B","leftValue":"ywf_function_test05","leftType":"FEATURE","operator":"eq","rightValue":"232"}],"logical":"OR","type":"CASCADE","id":"node_2D89E174"}],"logical":"AND","type":"DESCRIPTION"}',
        },
      },
      ports: {
        groups: {
          IN: {
            position: 'top',
            attrs: {
              circle: {
                r: 4,
                magnet: 'passive',
                stroke: '#5F95FF',
                strokeWidth: 1,
                fill: '#fff',
              },
            },
          },
          OUT: {
            position: 'bottom',
            attrs: {
              circle: {
                r: 4,
                magnet: true,
                stroke: '#5F95FF',
                strokeWidth: 1,
                fill: '#fff',
              },
            },
          },
        },
        items: [
          {
            id: 'IN',
            group: 'IN',
          },
          {
            id: 'OUT',
            group: 'OUT',
          },
        ],
      },
      id: 'b9f51230-f7a3-4360-bf1b-ecd5637a6a6a',
      tools: {
        items: [
          {
            name: 'button',
            args: {
              markup: [
                {
                  tagName: 'foreignObject',
                  attrs: {
                    y: -20,
                    x: 158,
                    width: 1,
                    height: 1,
                    nodeToolForeignObjectId: 'b9f51230-f7a3-4360-bf1b-ecd5637a6a6a',
                    overflow: 'hidden',
                  },
                  children: [
                    {
                      tagName: 'body',
                      ns: 'http://www.w3.org/1999/xhtml',
                      attrs: {
                        xmlns: 'http://www.w3.org/1999/xhtml',
                        style: 'width: 100%; height: 100%; background: transparent;',
                      },
                      children: [
                        {
                          tagName: 'div',
                          className: 'node-menu',
                          attrs: {
                            id: 'b9f51230-f7a3-4360-bf1b-ecd5637a6a6a',
                            style: 'width: 0; height: 0;',
                          },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          },
        ],
        name: null,
      },
    },
    {
      position: {
        x: 653,
        y: 258,
      },
      size: {
        width: 178,
        height: 36,
      },
      view: 'react-shape-view',
      shape: 'RECTANGLE_NODE',
      zIndex: 1,
      data: {
        nodeData: {
          type: 'ROUTE_DEFAULT',
          name: 'default',
          isHighLight: false,
        },
        busiData: {
          name: 'RT_1703761279884_4',
          desc: 'default',
          expressionJson: '',
        },
      },
      ports: {
        groups: {
          IN: {
            position: 'top',
            attrs: {
              circle: {
                r: 4,
                magnet: 'passive',
                stroke: '#5F95FF',
                strokeWidth: 1,
                fill: '#fff',
              },
            },
          },
          OUT: {
            position: 'bottom',
            attrs: {
              circle: {
                r: 4,
                magnet: true,
                stroke: '#5F95FF',
                strokeWidth: 1,
                fill: '#fff',
              },
            },
          },
        },
        items: [
          {
            id: 'IN',
            group: 'IN',
          },
          {
            id: 'OUT',
            group: 'OUT',
          },
        ],
      },
      id: 'c684bcad-cd6f-4bef-a1f6-c75b59f1edeb',
      tools: {
        items: [
          {
            name: 'button',
            args: {
              markup: [
                {
                  tagName: 'foreignObject',
                  attrs: {
                    y: -20,
                    x: 158,
                    width: 1,
                    height: 1,
                    nodeToolForeignObjectId: 'c684bcad-cd6f-4bef-a1f6-c75b59f1edeb',
                    overflow: 'hidden',
                  },
                  children: [
                    {
                      tagName: 'body',
                      ns: 'http://www.w3.org/1999/xhtml',
                      attrs: {
                        xmlns: 'http://www.w3.org/1999/xhtml',
                        style: 'width: 100%; height: 100%; background: transparent;',
                      },
                      children: [
                        {
                          tagName: 'div',
                          className: 'node-menu',
                          attrs: {
                            id: 'c684bcad-cd6f-4bef-a1f6-c75b59f1edeb',
                            style: 'width: 0; height: 0;',
                          },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          },
        ],
        name: null,
      },
    },
    {
      position: {
        x: 415,
        y: 372,
      },
      size: {
        width: 178,
        height: 36,
      },
      view: 'react-shape-view',
      shape: 'RECTANGLE_NODE',
      zIndex: 1,
      data: {
        nodeData: {
          type: 'ASSIGN',
          name: '赋值',
          isHighLight: false,
        },
        busiData: {
          name: 'AS_1703761144534',
          nodeType: 'assignmentNode',
          desc: 'fz1',
          edges: [],
          expression:
            '{"assignmentStatements":[{"id":"1703761107212","leftValue":"golden_plus_card_num","rightValue":"1","rightType":"script"},{"id":"1703761114684","leftValue":"istest","rightValue":"1","rightType":"script"}]}',
        },
      },
      ports: {
        groups: {
          IN: {
            position: 'top',
            attrs: {
              circle: {
                r: 4,
                magnet: 'passive',
                stroke: '#5F95FF',
                strokeWidth: 1,
                fill: '#fff',
              },
            },
          },
          OUT: {
            position: 'bottom',
            attrs: {
              circle: {
                r: 4,
                magnet: true,
                stroke: '#5F95FF',
                strokeWidth: 1,
                fill: '#fff',
              },
            },
          },
        },
        items: [
          {
            id: 'IN',
            group: 'IN',
          },
          {
            id: 'OUT',
            group: 'OUT',
          },
        ],
      },
      id: 'c6a5c7cc-1909-41f4-aa90-79901b08894a',
      tools: {
        items: [
          {
            name: 'button',
            args: {
              markup: [
                {
                  tagName: 'foreignObject',
                  attrs: {
                    y: -20,
                    x: 158,
                    width: 1,
                    height: 1,
                    nodeToolForeignObjectId: 'c6a5c7cc-1909-41f4-aa90-79901b08894a',
                    overflow: 'hidden',
                  },
                  children: [
                    {
                      tagName: 'body',
                      ns: 'http://www.w3.org/1999/xhtml',
                      attrs: {
                        xmlns: 'http://www.w3.org/1999/xhtml',
                        style: 'width: 100%; height: 100%; background: transparent;',
                      },
                      children: [
                        {
                          tagName: 'div',
                          className: 'node-menu',
                          attrs: {
                            id: 'c6a5c7cc-1909-41f4-aa90-79901b08894a',
                            style: 'width: 0; height: 0;',
                          },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          },
        ],
        name: null,
      },
    },
    {
      position: {
        x: 653,
        y: 372,
      },
      size: {
        width: 178,
        height: 36,
      },
      view: 'react-shape-view',
      shape: 'RECTANGLE_NODE',
      zIndex: 1,
      data: {
        nodeData: {
          type: 'ASSIGN',
          name: '赋值',
          isHighLight: false,
        },
        busiData: {
          name: 'AS_1703761271356',
          desc: 'fz2',
          expression:
            '{"assignmentStatements":[{"id":"1703761244350","leftValue":"is_car_holder","rightValue":"3232","rightType":"script"},{"id":"1703772151613","leftValue":"istest","rightValue":"=false","rightType":"script","isEqualBegin":true},{"id":"1703817058953","leftValue":"a_2","rightValue":"r3","rightType":"script"},{"id":"1703817059127","leftValue":"a_4","rightValue":"223433","rightType":"script","isEqualBegin":false},{"id":"1703817059273","leftValue":"a_1","rightValue":"54","rightType":"script"},{"id":"1703817059431","leftValue":"a_6","rightValue":"65","rightType":"script"},{"id":"1703817059583","leftValue":"a_5","rightValue":"567","rightType":"script"},{"id":"1703817059717","leftValue":"a_7","rightValue":"67868","rightType":"script"}]}',
        },
      },
      ports: {
        groups: {
          IN: {
            position: 'top',
            attrs: {
              circle: {
                r: 4,
                magnet: 'passive',
                stroke: '#5F95FF',
                strokeWidth: 1,
                fill: '#fff',
              },
            },
          },
          OUT: {
            position: 'bottom',
            attrs: {
              circle: {
                r: 4,
                magnet: true,
                stroke: '#5F95FF',
                strokeWidth: 1,
                fill: '#fff',
              },
            },
          },
        },
        items: [
          {
            id: 'IN',
            group: 'IN',
          },
          {
            id: 'OUT',
            group: 'OUT',
          },
        ],
      },
      id: '40e3ba33-9642-4155-ae62-e7c3b9df7a96',
      tools: {
        items: [
          {
            name: 'button',
            args: {
              markup: [
                {
                  tagName: 'foreignObject',
                  attrs: {
                    y: -20,
                    x: 158,
                    width: 1,
                    height: 1,
                    nodeToolForeignObjectId: '40e3ba33-9642-4155-ae62-e7c3b9df7a96',
                    overflow: 'hidden',
                  },
                  children: [
                    {
                      tagName: 'body',
                      ns: 'http://www.w3.org/1999/xhtml',
                      attrs: {
                        xmlns: 'http://www.w3.org/1999/xhtml',
                        style: 'width: 100%; height: 100%; background: transparent;',
                      },
                      children: [
                        {
                          tagName: 'div',
                          className: 'node-menu',
                          attrs: {
                            id: '40e3ba33-9642-4155-ae62-e7c3b9df7a96',
                            style: 'width: 0; height: 0;',
                          },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          },
        ],
        name: null,
      },
    },
  ],
}
const { nodes, edges } = data

// 初始节点为开始节点

export default function graphData2domData(targetEdges, ruleNodes, nodes, edges, utils) {
  targetEdges.forEach((edge) => {
    const targetNode = nodes.find((node) => node.id === edge.target.cell)
    const { type } = targetNode.data.nodeData
    const { name, desc, expression } = targetNode.data.busiData

    console.log(targetNode)
    if (type === 'ASSIGN') {
      // 没有路由节点, 直接赋值节点
      const assignmentStatements = JSON.parse(expression).assignmentStatements
      utils.assignList.push(assignmentStatements)
      ruleNodes.push({
        name,
        desc,
        collapsed: true,
        ruleNode: [],
        assignmentNode: {
          expression: assignmentStatements,
          name,
          desc,
        },
        type: 'ASSIGN',
      })
      // return assignList
    }
    // 处理默认节点
    const defaulTargetEdges = edges
      .filter((edge) => edge.source.cell === targetNode.id)
      .sort((a, b) => a.data.level - b.data.level)
    console.log('length', defaulTargetEdges.length)

    if (defaulTargetEdges.length == 0) return
    if (defaulTargetEdges.length == 1) {
      // 只有一个子节点, 则为赋值节点
      const assignNode = nodes.find((node) => node.id === defaulTargetEdges[0].target.cell)
      console.log('assignNode', assignNode.data.busiData)
      const { expression, name: assignName } = assignNode.data.busiData
      const { name, desc, expressionJson } = targetNode.data.busiData
      const assignmentStatements = expression ? JSON.parse(expression).assignmentStatements : []
      utils.assignList.push(assignmentStatements)
      ruleNodes.push({
        name: generateid(),
        desc,
        ruleNode: [],
        collapsed: true,
        expressionJson: getData(expressionJson),
        assignmentNode: {
          expression: assignmentStatements,
          // name: assignName,
          name: 'AS_' + assignName + generateid(),
        },
        type: 'ASSIGN',
      })
      // return assignList
      // 赋值节点
    } else {
      // 规则节点

      const { name, desc, expressionJson } = targetNode.data.busiData
      const nodeData = {
        name,
        desc,
        collapsed: true,
        // expressionJson: expressionJson ? JSON.parse(expressionJson) : '',
        expressionJson: getData(expressionJson),
        ruleNode: [],
        type: 'RULE',
      }
      ruleNodes.push(nodeData)
      graphData2domData(defaulTargetEdges, nodeData.ruleNode, nodes, edges, utils)
    }
    //   ruleNodes.push(targetNode)
  })
}

export function formatDomData(rootNode, initExprList = []) {
  const exprList = [...initExprList]
  rootNode.forEach((ruleNode) => {
    const { name, desc, expressionJson, assignmentNode, type } = ruleNode
    const submitGraphData = expressionJson && subtrfixGraphData(expressionJson)

    ruleNode.expressionJson = expressionJson && JSON.stringify(submitGraphData)
    if (expressionJson) {
      exprList.push({
        name,
        desc,
        expr: ruleNode.expressionJson,
      })
    }

    if (type === 'ASSIGN') {
      // 赋值节点·
      const { expression } = assignmentNode
      ruleNode.ruleNode = null
      // 决策表数据
      // expression.rightValue = JSON.stringify(rightValue)
      expression?.forEach((item) => {
        if (item.rightType == 'decision_table') {
          item.rightValue = JSON.stringify(item.rightValue)
        }
      })
      ruleNode.assignmentNode.expression = JSON.stringify({
        assignmentStatements: expression,
      })
      ruleNode.assignmentNode.name = 'AS_' + generateid()
      return ruleNode
    }
    if (type === 'RULE') {
      ruleNode.assignmentNode = null
      // 规则节点·
      if (ruleNode.ruleNode.length > 0) {
        formatDomData(ruleNode.ruleNode, exprList)
      }
    }
  })
  return {
    exprList,
    rootNode,
  }
}

export function formatBackDomData(rootNode) {
  rootNode.forEach((ruleNode) => {
    const { name, desc, expressionJson, assignmentNode, type } = ruleNode
    // const submitGraphData = expressionJson && subtrfixGraphData(expressionJson)
    ruleNode.expressionJson = getData(expressionJson)
    if (type === 'ASSIGN') {
      // 赋值节点·
      const { name: assignName, expression } = assignmentNode
      ruleNode.assignmentNode.expression = JSON.parse(expression)?.assignmentStatements || [{}]

      return ruleNode
    }
    if (type === 'RULE') {
      // 规则节点·
      formatBackDomData(ruleNode.ruleNode)
    }
  })
  return rootNode
}
// graphData2domData(targetEdges, ruleNodes)
// // console.log(targetEdges)
// console.log('ruleNodes', ruleNodes)
// console.log('ruleNodes.ruleNodes', ruleNodes[0].ruleNodes)

// if (targetNode.data.nodeData.type === 'ROUTE') {
// } else if (targetNode.data.nodeData.type === 'ROUTE_DEFAULT') {
