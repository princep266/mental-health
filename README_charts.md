# Mental Health Assessment - Semi-Donut Charts (Python)

This Python implementation creates beautiful, centered semi-donut charts for mental health assessment results, matching the design from the web application.

## Features

- **Centered Semi-Donut Charts**: Professional-looking progress indicators
- **Color-Coded Severity**: Red for depression, amber for anxiety, purple for stress
- **Automatic Severity Calculation**: Based on standardized assessment scales
- **Multiple Output Formats**: Display charts or save as PNG images
- **Customizable**: Easy to modify colors, sizes, and scores

## Installation

1. Install required dependencies:
```bash
pip install -r requirements_charts.txt
```

Or install manually:
```bash
pip install matplotlib numpy
```

## Quick Start

### Basic Usage

```python
from semi_donut_charts import create_combined_assessment_charts
import matplotlib.pyplot as plt

# Create charts with sample data
fig1, fig2, fig3, fig_combined = create_combined_assessment_charts(
    depression_score=9,   # PHQ-9 score
    anxiety_score=7,      # GAD-7 score
    stress_score=14       # PSS-10 score
)

# Display the combined chart
plt.show()
```

### Save Charts as Images

```python
from semi_donut_charts import save_charts_as_images

# Save all charts as PNG files
save_charts_as_images(
    depression_score=9,
    anxiety_score=7,
    stress_score=14,
    output_dir='my_charts'
)
```

### Create Individual Charts

```python
from semi_donut_charts import create_semi_donut_chart

# Create a single depression chart
fig = create_semi_donut_chart(
    score=15,                    # Current score
    max_score=27,                # Maximum score
    title='Depression (PHQ-9)',  # Chart title
    color='#ef4444',            # Chart color
    size=(8, 4)                 # Figure size
)
```

## Assessment Scales

### Depression (PHQ-9)
- **Range**: 0-27 points
- **Severity Levels**:
  - 0-4: Minimal
  - 5-9: Mild
  - 10-14: Moderate
  - 15-19: Moderately Severe
  - 20-27: Severe

### Anxiety (GAD-7)
- **Range**: 0-21 points
- **Severity Levels**:
  - 0-4: Minimal
  - 5-9: Mild
  - 10-14: Moderate
  - 15-21: Severe

### Stress (PSS-10)
- **Range**: 0-40 points
- **Severity Levels**:
  - 0-13: Low
  - 14-26: Moderate
  - 27-40: High

## Color Scheme

- **Depression**: `#ef4444` (Red)
- **Anxiety**: `#f59e0b` (Amber)
- **Stress**: `#8b5cf6` (Purple)
- **Background**: `#e5e7eb` (Light Gray)

## Examples

### Example 1: Run the Example Script
```bash
python example_usage.py
```

This will create multiple chart examples with different severity levels.

### Example 2: Custom Assessment Results
```python
from semi_donut_charts import create_combined_assessment_charts
import matplotlib.pyplot as plt

# Your assessment results
my_depression_score = 12  # Moderate depression
my_anxiety_score = 8      # Mild anxiety
my_stress_score = 18      # Moderate stress

# Create charts
fig1, fig2, fig3, fig_combined = create_combined_assessment_charts(
    depression_score=my_depression_score,
    anxiety_score=my_anxiety_score,
    stress_score=my_stress_score
)

# Display
plt.show()
```

### Example 3: Batch Processing
```python
from semi_donut_charts import save_charts_as_images

# Process multiple assessments
assessments = [
    (9, 7, 14),   # Assessment 1
    (15, 12, 25), # Assessment 2
    (3, 2, 8),    # Assessment 3
]

for i, (dep, anx, stress) in enumerate(assessments):
    save_charts_as_images(
        depression_score=dep,
        anxiety_score=anx,
        stress_score=stress,
        output_dir=f'assessment_{i+1}'
    )
```

## Customization

### Custom Colors
```python
# Create chart with custom color
fig = create_semi_donut_chart(
    score=10,
    max_score=27,
    title='Custom Assessment',
    color='#3b82f6',  # Custom blue color
    size=(10, 5)      # Larger size
)
```

### Custom Severity Levels
You can modify the `get_severity_level()` function in `semi_donut_charts.py` to use different severity thresholds.

## File Structure

```
Mental Health/
├── semi_donut_charts.py      # Main chart generation functions
├── example_usage.py          # Usage examples
├── requirements_charts.txt   # Python dependencies
└── README_charts.md         # This documentation
```

## Output Files

When saving charts, the following files are created:
- `depression_chart.png` - Individual depression chart
- `anxiety_chart.png` - Individual anxiety chart
- `stress_chart.png` - Individual stress chart
- `combined_assessment.png` - All three charts in one image

## Integration with Web App

These Python charts can be used to:
1. Generate static images for reports
2. Create visualizations for data analysis
3. Generate charts for offline use
4. Create high-resolution images for presentations

The design matches the web application's semi-donut charts, ensuring visual consistency across platforms.

## Troubleshooting

### Common Issues

1. **Import Error**: Make sure matplotlib and numpy are installed
   ```bash
   pip install matplotlib numpy
   ```

2. **Display Issues**: If charts don't display, try:
   ```python
   import matplotlib
   matplotlib.use('TkAgg')  # or 'Qt5Agg'
   ```

3. **Save Issues**: Ensure the output directory exists or is writable

### Performance Tips

- For batch processing, close figures after saving:
  ```python
  plt.close(fig)
  ```
- Use lower DPI for faster generation:
  ```python
  fig.savefig('chart.png', dpi=150)
  ```

## License

This code is part of the Mental Health Assessment project and follows the same license terms.
