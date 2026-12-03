begin;
select pg_advisory_xact_lock(827511);

create extension if not exists pg_jsonschema with schema extensions;

-- The JSON Schema comes from scripts/family-data-schema.ts. The regression suite checks for drift.
-- Validate new writes and imports without rewriting existing family rows or archives.
create or replace function family_private.valid_data(p_data jsonb)
returns boolean language plpgsql immutable set search_path = '' as $$
begin
  if p_data is null or octet_length(p_data::text) > 2000000 then return false; end if;
  if not extensions.jsonb_matches_schema($schema$
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "profiles": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "minLength": 1,
            "maxLength": 40
          },
          "name": {
            "default": "",
            "type": "string",
            "maxLength": 24
          },
          "jersey": {
            "default": "",
            "type": "string",
            "maxLength": 3
          },
          "position": {
            "default": null,
            "anyOf": [
              {
                "type": "number",
                "const": 1
              },
              {
                "type": "number",
                "const": 2
              },
              {
                "type": "number",
                "const": 3
              },
              {
                "type": "number",
                "const": 4
              },
              {
                "type": "number",
                "const": 5
              },
              {
                "type": "null"
              }
            ]
          },
          "teamColor": {
            "default": "red",
            "type": "string",
            "enum": [
              "red",
              "blue",
              "green",
              "orange",
              "purple",
              "navy",
              "black"
            ]
          },
          "theme": {
            "default": "kid",
            "type": "string",
            "enum": [
              "kid",
              "coach"
            ]
          },
          "quizScope": {
            "default": "mine",
            "type": "string",
            "enum": [
              "mine",
              "all"
            ]
          },
          "favStar": {
            "default": null,
            "anyOf": [
              {
                "type": "string",
                "maxLength": 40
              },
              {
                "type": "null"
              }
            ]
          },
          "favTeam": {
            "default": null,
            "anyOf": [
              {
                "type": "string",
                "maxLength": 40
              },
              {
                "type": "null"
              }
            ]
          },
          "createdAt": {
            "default": 0,
            "type": "number"
          }
        },
        "required": [
          "id"
        ]
      }
    },
    "myPlays": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "$ref": "#/definitions/__schema0"
          },
          "title": {
            "$ref": "#/definitions/__schema1"
          },
          "category": {
            "$ref": "#/definitions/__schema2"
          },
          "court": {
            "$ref": "#/definitions/__schema3"
          },
          "team": {
            "$ref": "#/definitions/__schema4"
          },
          "difficulty": {
            "$ref": "#/definitions/__schema5"
          },
          "summary": {
            "$ref": "#/definitions/__schema1"
          },
          "steps": {
            "$ref": "#/definitions/__schema6"
          },
          "roles": {
            "$ref": "#/definitions/__schema15"
          },
          "academy": {
            "$ref": "#/definitions/__schema16"
          }
        },
        "required": [
          "id",
          "title",
          "category",
          "court",
          "difficulty",
          "summary",
          "steps"
        ]
      }
    },
    "games": {
      "type": "object",
      "propertyNames": {
        "$ref": "#/definitions/__schema17"
      },
      "additionalProperties": {
        "type": "object",
        "propertyNames": {
          "type": "string",
          "enum": [
            "sut-ustasi",
            "pas-yolu",
            "slalom",
            "iki-mi-uc-mu",
            "ribaund-kap",
            "hakem-ol",
            "sut-merdiveni",
            "ucluk-yarismasi",
            "smac",
            "funderstruck",
            "like",
            "canli-savun",
            "top-surme",
            "funder-hikaye"
          ]
        },
        "additionalProperties": {
          "type": "object",
          "properties": {
            "best": {
              "type": "number",
              "minimum": 0
            },
            "played": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "last": {
              "type": "number"
            }
          },
          "required": [
            "best",
            "played",
            "last"
          ]
        }
      }
    },
    "progress": {
      "type": "object",
      "propertyNames": {
        "$ref": "#/definitions/__schema17"
      },
      "additionalProperties": {
        "$ref": "#/definitions/__schema18"
      }
    },
    "answers": {
      "type": "object",
      "propertyNames": {
        "$ref": "#/definitions/__schema17"
      },
      "additionalProperties": {
        "maxItems": 3000,
        "type": "array",
        "items": {
          "$ref": "#/definitions/__schema19"
        }
      }
    },
    "stamps": {
      "$ref": "#/definitions/__schema18"
    },
    "deleted": {
      "$ref": "#/definitions/__schema18"
    }
  },
  "required": [
    "profiles",
    "myPlays",
    "games",
    "stamps",
    "deleted"
  ],
  "additionalProperties": false,
  "definitions": {
    "__schema0": {
      "type": "string",
      "pattern": "^[a-z0-9][a-z0-9-]{1,63}$"
    },
    "__schema1": {
      "anyOf": [
        {
          "type": "string",
          "maxLength": 400
        },
        {
          "type": "object",
          "propertyNames": {
            "type": "string",
            "minLength": 2,
            "maxLength": 5
          },
          "additionalProperties": {
            "type": "string",
            "maxLength": 400
          }
        }
      ]
    },
    "__schema2": {
      "type": "string",
      "enum": [
        "temel",
        "set",
        "cizgi-disi",
        "hizli-hucum",
        "savunma",
        "pres-geri-donus"
      ]
    },
    "__schema3": {
      "type": "string",
      "enum": [
        "half",
        "full"
      ]
    },
    "__schema4": {
      "default": "offense",
      "type": "string",
      "enum": [
        "offense",
        "defense"
      ]
    },
    "__schema5": {
      "anyOf": [
        {
          "type": "number",
          "const": 1
        },
        {
          "type": "number",
          "const": 2
        },
        {
          "type": "number",
          "const": 3
        }
      ]
    },
    "__schema6": {
      "minItems": 1,
      "maxItems": 20,
      "type": "array",
      "items": {
        "$ref": "#/definitions/__schema7"
      }
    },
    "__schema7": {
      "type": "object",
      "properties": {
        "players": {
          "type": "object",
          "properties": {
            "O1": {
              "$ref": "#/definitions/__schema8"
            },
            "O2": {
              "$ref": "#/definitions/__schema8"
            },
            "O3": {
              "$ref": "#/definitions/__schema8"
            },
            "O4": {
              "$ref": "#/definitions/__schema8"
            },
            "O5": {
              "$ref": "#/definitions/__schema8"
            },
            "D1": {
              "allOf": [
                {
                  "$ref": "#/definitions/__schema8"
                }
              ]
            },
            "D2": {
              "allOf": [
                {
                  "$ref": "#/definitions/__schema8"
                }
              ]
            },
            "D3": {
              "allOf": [
                {
                  "$ref": "#/definitions/__schema8"
                }
              ]
            },
            "D4": {
              "allOf": [
                {
                  "$ref": "#/definitions/__schema8"
                }
              ]
            },
            "D5": {
              "allOf": [
                {
                  "$ref": "#/definitions/__schema8"
                }
              ]
            }
          },
          "required": [
            "O1",
            "O2",
            "O3",
            "O4",
            "O5"
          ]
        },
        "ball": {
          "anyOf": [
            {
              "$ref": "#/definitions/__schema9"
            },
            {
              "$ref": "#/definitions/__schema8"
            },
            {
              "type": "null"
            }
          ]
        },
        "arrows": {
          "default": [],
          "maxItems": 12,
          "type": "array",
          "items": {
            "$ref": "#/definitions/__schema10"
          }
        },
        "text": {
          "$ref": "#/definitions/__schema1"
        },
        "focusNote": {
          "type": "object",
          "properties": {
            "1": {
              "allOf": [
                {
                  "$ref": "#/definitions/__schema1"
                }
              ]
            },
            "2": {
              "allOf": [
                {
                  "$ref": "#/definitions/__schema1"
                }
              ]
            },
            "3": {
              "allOf": [
                {
                  "$ref": "#/definitions/__schema1"
                }
              ]
            },
            "4": {
              "allOf": [
                {
                  "$ref": "#/definitions/__schema1"
                }
              ]
            },
            "5": {
              "allOf": [
                {
                  "$ref": "#/definitions/__schema1"
                }
              ]
            },
            "D1": {
              "allOf": [
                {
                  "$ref": "#/definitions/__schema1"
                }
              ]
            },
            "D2": {
              "allOf": [
                {
                  "$ref": "#/definitions/__schema1"
                }
              ]
            },
            "D3": {
              "allOf": [
                {
                  "$ref": "#/definitions/__schema1"
                }
              ]
            },
            "D4": {
              "allOf": [
                {
                  "$ref": "#/definitions/__schema1"
                }
              ]
            },
            "D5": {
              "allOf": [
                {
                  "$ref": "#/definitions/__schema1"
                }
              ]
            }
          }
        }
      },
      "required": [
        "players",
        "ball",
        "text"
      ]
    },
    "__schema8": {
      "type": "object",
      "properties": {
        "x": {
          "type": "number",
          "minimum": -1.5,
          "maximum": 16.5
        },
        "y": {
          "type": "number",
          "minimum": -1.5,
          "maximum": 29.5
        }
      },
      "required": [
        "x",
        "y"
      ]
    },
    "__schema9": {
      "type": "string",
      "enum": [
        "O1",
        "O2",
        "O3",
        "O4",
        "O5",
        "D1",
        "D2",
        "D3",
        "D4",
        "D5"
      ]
    },
    "__schema10": {
      "type": "object",
      "properties": {
        "type": {
          "$ref": "#/definitions/__schema11"
        },
        "from": {
          "$ref": "#/definitions/__schema9"
        },
        "to": {
          "$ref": "#/definitions/__schema12"
        },
        "via": {
          "$ref": "#/definitions/__schema13"
        },
        "order": {
          "$ref": "#/definitions/__schema14"
        }
      },
      "required": [
        "type",
        "from"
      ]
    },
    "__schema11": {
      "type": "string",
      "enum": [
        "pass",
        "cut",
        "dribble",
        "screen"
      ]
    },
    "__schema12": {
      "anyOf": [
        {
          "$ref": "#/definitions/__schema9"
        },
        {
          "$ref": "#/definitions/__schema8"
        }
      ]
    },
    "__schema13": {
      "maxItems": 4,
      "type": "array",
      "items": {
        "$ref": "#/definitions/__schema8"
      }
    },
    "__schema14": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9
    },
    "__schema15": {
      "type": "object",
      "propertyNames": {
        "$ref": "#/definitions/__schema9"
      },
      "additionalProperties": {
        "type": "object",
        "properties": {
          "task": {
            "$ref": "#/definitions/__schema1"
          },
          "follow": {
            "allOf": [
              {
                "$ref": "#/definitions/__schema1"
              }
            ]
          },
          "move": {
            "allOf": [
              {
                "$ref": "#/definitions/__schema1"
              }
            ]
          },
          "receive": {
            "allOf": [
              {
                "$ref": "#/definitions/__schema1"
              }
            ]
          },
          "decide": {
            "allOf": [
              {
                "$ref": "#/definitions/__schema1"
              }
            ]
          }
        },
        "required": [
          "task"
        ]
      }
    },
    "__schema16": {
      "type": "string",
      "enum": [
        "rookie",
        "rising",
        "allstar"
      ]
    },
    "__schema17": {
      "type": "string",
      "pattern": "^(?!(?:__proto__|constructor|prototype)$)"
    },
    "__schema18": {
      "type": "object",
      "propertyNames": {
        "$ref": "#/definitions/__schema17"
      },
      "additionalProperties": {
        "type": "number",
        "minimum": -1.7976931348623157e+308,
        "maximum": 1.7976931348623157e+308
      }
    },
    "__schema19": {
      "type": "object",
      "properties": {
        "i": {
          "type": "string",
          "minLength": 1,
          "maxLength": 40
        },
        "t": {
          "type": "number"
        },
        "s": {
          "type": "string",
          "enum": [
            "quiz",
            "ders"
          ]
        },
        "k": {
          "type": "string",
          "enum": [
            "off",
            "def",
            "karar"
          ]
        },
        "p": {
          "type": "integer",
          "minimum": 0,
          "maximum": 5
        },
        "q": {
          "type": "string",
          "maxLength": 80
        },
        "ok": {
          "anyOf": [
            {
              "type": "number",
              "const": 0
            },
            {
              "type": "number",
              "const": 1
            }
          ]
        },
        "g": {
          "type": "string",
          "maxLength": 40
        },
        "m": {
          "type": "integer",
          "minimum": 0,
          "maximum": 400
        },
        "e": {
          "maxItems": 8,
          "type": "array",
          "items": {
            "$ref": "#/definitions/__schema20"
          }
        }
      },
      "required": [
        "i",
        "t",
        "s",
        "k",
        "p",
        "q",
        "ok"
      ]
    },
    "__schema20": {
      "type": "object",
      "properties": {
        "kind": {
          "type": "string",
          "enum": [
            "perspective",
            "scenario"
          ]
        },
        "key": {
          "type": "string",
          "minLength": 1,
          "maxLength": 40
        },
        "ok": {
          "anyOf": [
            {
              "type": "number",
              "const": 0
            },
            {
              "type": "number",
              "const": 1
            }
          ]
        }
      },
      "required": [
        "kind",
        "key",
        "ok"
      ]
    }
  }
}
$schema$::json, p_data) then
    return false;
  end if;

  if exists (
    select 1 from jsonb_array_elements(p_data->'profiles') profile
    group by profile->>'id'
    having count(*) > 1 or profile->>'id' in ('__proto__', 'constructor', 'prototype')
  ) or exists (
    select 1 from jsonb_array_elements(p_data->'myPlays') play
    group by play->>'id'
    having count(*) > 1
  ) or exists (
    select 1 from jsonb_each(coalesce(p_data->'answers', '{}'::jsonb)) profile
    where exists (
      select 1 from jsonb_array_elements(profile.value) answer
      group by answer->>'i' having count(*) > 1
    )
  ) then
    return false;
  end if;

  -- These cross-field rules match the tactic decoder's refinements.
  return not exists (
    select 1 from jsonb_array_elements(p_data->'myPlays') play
    cross join lateral jsonb_array_elements(play->'steps') step
    where (play->>'court' = 'half' and exists (
      select 1 from jsonb_each(step->'players') player
      where case when player.key ~ '^[OD][1-5]$' then (player.value->>'y')::numeric > 14.5 else false end
    )) or exists (
      select 1 from jsonb_array_elements(coalesce(step->'arrows', '[]'::jsonb)) arrow
      where case when arrow->>'type' = 'pass'
        then jsonb_typeof(arrow->'to') is distinct from 'string' or arrow->>'to' = arrow->>'from'
        else jsonb_typeof(arrow->'to') = 'string'
      end
    )
  );
exception when data_exception then
  return false;
end;
$$;

revoke all on function family_private.valid_data(jsonb) from public, anon, authenticated, service_role;
commit;
