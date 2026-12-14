import type {BannerDesignV1} from '../../core/expansion/banner-v1';
// Offline bounded bitset beam search: 32 basic masks, two colors, six layers, mixed IoU / false-positive penalties. Candidates are re-scored against the current actual renderer; never assume the stored recipe is readable in game.
export const OFFLINE_GLYPH_CANDIDATES:Partial<Record<string,Pick<BannerDesignV1,'base'|'layers'>>>={
  "2": {
    "base": "white",
    "layers": [
      {
        "pattern": "stripe_top",
        "dye": "black"
      },
      {
        "pattern": "rhombus",
        "dye": "white"
      },
      {
        "pattern": "diagonal_up_right",
        "dye": "black"
      },
      {
        "pattern": "square_bottom_right",
        "dye": "white"
      },
      {
        "pattern": "cross",
        "dye": "white"
      },
      {
        "pattern": "triangle_bottom",
        "dye": "black"
      }
    ]
  },
  "3": {
    "base": "white",
    "layers": [
      {
        "pattern": "curly_border",
        "dye": "black"
      },
      {
        "pattern": "stripe_middle",
        "dye": "black"
      },
      {
        "pattern": "stripe_left",
        "dye": "white"
      },
      {
        "pattern": "triangles_bottom",
        "dye": "black"
      },
      {
        "pattern": "bricks",
        "dye": "white"
      },
      {
        "pattern": "triangles_top",
        "dye": "black"
      }
    ]
  },
  "4": {
    "base": "black",
    "layers": [
      {
        "pattern": "triangle_bottom",
        "dye": "white"
      },
      {
        "pattern": "half_horizontal",
        "dye": "white"
      },
      {
        "pattern": "stripe_right",
        "dye": "black"
      },
      {
        "pattern": "small_stripes",
        "dye": "white"
      },
      {
        "pattern": "rhombus",
        "dye": "black"
      },
      {
        "pattern": "circle",
        "dye": "white"
      }
    ]
  },
  "5": {
    "base": "white",
    "layers": [
      {
        "pattern": "stripe_middle",
        "dye": "black"
      },
      {
        "pattern": "bricks",
        "dye": "white"
      },
      {
        "pattern": "curly_border",
        "dye": "black"
      },
      {
        "pattern": "square_top_left",
        "dye": "black"
      },
      {
        "pattern": "square_top_right",
        "dye": "white"
      },
      {
        "pattern": "triangles_top",
        "dye": "black"
      }
    ]
  },
  "6": {
    "base": "white",
    "layers": [
      {
        "pattern": "stripe_middle",
        "dye": "black"
      },
      {
        "pattern": "bricks",
        "dye": "white"
      },
      {
        "pattern": "curly_border",
        "dye": "black"
      },
      {
        "pattern": "square_top_right",
        "dye": "white"
      },
      {
        "pattern": "stripe_left",
        "dye": "black"
      },
      {
        "pattern": "triangles_top",
        "dye": "black"
      }
    ]
  },
  "7": {
    "base": "white",
    "layers": [
      {
        "pattern": "border",
        "dye": "black"
      },
      {
        "pattern": "bricks",
        "dye": "black"
      },
      {
        "pattern": "stripe_bottom",
        "dye": "white"
      },
      {
        "pattern": "stripe_middle",
        "dye": "white"
      },
      {
        "pattern": "stripe_downleft",
        "dye": "black"
      },
      {
        "pattern": "square_bottom_left",
        "dye": "white"
      }
    ]
  },
  "8": {
    "base": "white",
    "layers": [
      {
        "pattern": "curly_border",
        "dye": "black"
      },
      {
        "pattern": "stripe_right",
        "dye": "black"
      },
      {
        "pattern": "cross",
        "dye": "white"
      },
      {
        "pattern": "stripe_middle",
        "dye": "black"
      },
      {
        "pattern": "bricks",
        "dye": "white"
      },
      {
        "pattern": "stripe_left",
        "dye": "black"
      }
    ]
  },
  "9": {
    "base": "black",
    "layers": [
      {
        "pattern": "creeper",
        "dye": "white"
      },
      {
        "pattern": "skull",
        "dye": "black"
      },
      {
        "pattern": "triangle_top",
        "dye": "white"
      },
      {
        "pattern": "stripe_bottom",
        "dye": "white"
      },
      {
        "pattern": "curly_border",
        "dye": "black"
      },
      {
        "pattern": "square_bottom_left",
        "dye": "white"
      }
    ]
  },
  "Q": {
    "base": "black",
    "layers": [
      {
        "pattern": "cross",
        "dye": "white"
      },
      {
        "pattern": "stripe_downright",
        "dye": "white"
      },
      {
        "pattern": "diagonal_up_left",
        "dye": "black"
      },
      {
        "pattern": "rhombus",
        "dye": "white"
      },
      {
        "pattern": "triangle_bottom",
        "dye": "black"
      }
    ]
  },
  "R": {
    "base": "white",
    "layers": [
      {
        "pattern": "curly_border",
        "dye": "black"
      },
      {
        "pattern": "half_horizontal_bottom",
        "dye": "white"
      },
      {
        "pattern": "stripe_left",
        "dye": "black"
      },
      {
        "pattern": "triangles_top",
        "dye": "black"
      },
      {
        "pattern": "circle",
        "dye": "black"
      },
      {
        "pattern": "stripe_downright",
        "dye": "black"
      }
    ]
  },
  "S": {
    "base": "white",
    "layers": [
      {
        "pattern": "border",
        "dye": "black"
      },
      {
        "pattern": "stripe_middle",
        "dye": "black"
      },
      {
        "pattern": "bricks",
        "dye": "white"
      },
      {
        "pattern": "border",
        "dye": "black"
      },
      {
        "pattern": "triangles_top",
        "dye": "black"
      },
      {
        "pattern": "square_top_left",
        "dye": "black"
      }
    ]
  },
  "V": {
    "base": "white",
    "layers": [
      {
        "pattern": "small_stripes",
        "dye": "black"
      },
      {
        "pattern": "diagonal_up_left",
        "dye": "black"
      },
      {
        "pattern": "rhombus",
        "dye": "white"
      },
      {
        "pattern": "border",
        "dye": "black"
      },
      {
        "pattern": "stripe_center",
        "dye": "white"
      },
      {
        "pattern": "triangles_bottom",
        "dye": "white"
      }
    ]
  },
  "X": {
    "base": "white",
    "layers": [
      {
        "pattern": "stripe_downright",
        "dye": "black"
      },
      {
        "pattern": "triangle_bottom",
        "dye": "white"
      },
      {
        "pattern": "stripe_downleft",
        "dye": "black"
      },
      {
        "pattern": "square_top_right",
        "dye": "black"
      },
      {
        "pattern": "triangle_top",
        "dye": "white"
      },
      {
        "pattern": "square_top_left",
        "dye": "black"
      }
    ]
  },
  "Y": {
    "base": "white",
    "layers": [
      {
        "pattern": "stripe_downright",
        "dye": "black"
      },
      {
        "pattern": "half_horizontal_bottom",
        "dye": "white"
      },
      {
        "pattern": "stripe_center",
        "dye": "black"
      },
      {
        "pattern": "square_top_right",
        "dye": "black"
      },
      {
        "pattern": "triangle_top",
        "dye": "white"
      },
      {
        "pattern": "square_top_left",
        "dye": "black"
      }
    ]
  },
  "J": {
    "base": "white",
    "layers": [
      {
        "pattern": "stripe_right",
        "dye": "black"
      },
      {
        "pattern": "curly_border",
        "dye": "white"
      },
      {
        "pattern": "square_top_right",
        "dye": "black"
      },
      {
        "pattern": "small_stripes",
        "dye": "white"
      },
      {
        "pattern": "triangles_top",
        "dye": "black"
      },
      {
        "pattern": "square_top_left",
        "dye": "white"
      }
    ]
  },
  "P": {
    "base": "black",
    "layers": [
      {
        "pattern": "triangle_top",
        "dye": "white"
      },
      {
        "pattern": "border",
        "dye": "black"
      },
      {
        "pattern": "stripe_bottom",
        "dye": "white"
      },
      {
        "pattern": "stripe_left",
        "dye": "black"
      },
      {
        "pattern": "bricks",
        "dye": "white"
      },
      {
        "pattern": "stripe_left",
        "dye": "black"
      }
    ]
  },

  "!": {
    "base": "white",
    "layers": [
      {
        "pattern": "diagonal_right",
        "dye": "black"
      },
      {
        "pattern": "border",
        "dye": "black"
      },
      {
        "pattern": "stripe_right",
        "dye": "white"
      },
      {
        "pattern": "stripe_left",
        "dye": "white"
      },
      {
        "pattern": "stripe_downright",
        "dye": "white"
      },
      {
        "pattern": "circle",
        "dye": "black"
      }
    ]
  },
  "?": {
    "base": "white",
    "layers": [
      {
        "pattern": "border",
        "dye": "black"
      },
      {
        "pattern": "stripe_right",
        "dye": "black"
      },
      {
        "pattern": "cross",
        "dye": "white"
      },
      {
        "pattern": "square_bottom_right",
        "dye": "white"
      },
      {
        "pattern": "stripe_left",
        "dye": "white"
      },
      {
        "pattern": "square_top_left",
        "dye": "black"
      }
    ]
  }

};
