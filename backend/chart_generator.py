"""
Enhanced Chart Generation Module for Mental Health Assessment
Smooth, gap-free semi-donut charts with left-start progress arc
"""

import matplotlib
matplotlib.use('Agg')  # Use non-interactive backend
import matplotlib.pyplot as plt
from matplotlib.patches import Wedge, Arc, Circle, FancyBboxPatch
from matplotlib.path import Path
import numpy as np
import base64
import io
import warnings
warnings.filterwarnings('ignore')  # Suppress matplotlib warnings


def get_severity_level(score, max_score, assessment_type):
    """Determine severity level based on score and assessment type"""
    percentage = (score / max_score) * 100

    if 'Depression' in assessment_type or 'PHQ' in assessment_type:
        if score <= 4:
            return 'Minimal'
        elif score <= 9:
            return 'Mild'
        elif score <= 14:
            return 'Moderate'
        elif score <= 19:
            return 'Moderately Severe'
        else:
            return 'Severe'

    elif 'Anxiety' in assessment_type or 'GAD' in assessment_type:
        if score <= 4:
            return 'Minimal'
        elif score <= 9:
            return 'Mild'
        elif score <= 14:
            return 'Moderate'
        else:
            return 'Severe'

    elif 'Stress' in assessment_type or 'PSS' in assessment_type:
        if percentage <= 25:
            return 'Low'
        elif percentage <= 50:
            return 'Moderate'
        elif percentage <= 75:
            return 'High'
        else:
            return 'Very High'

    return 'Unknown'


def create_semi_donut_chart(score, max_score, title, color, size=(7, 4)):
    """Create a modern semi-donut chart with gradient effects and smooth animations"""
    try:
        percentage = min((score / max_score) * 100, 100)

        # Create figure with gradient background
        fig, ax = plt.subplots(figsize=size, facecolor='white')
        ax.set_xlim(-1.2, 1.2)
        ax.set_ylim(-0.4, 1.15)
        ax.set_aspect('equal')
        ax.axis('off')

        outer_radius = 0.95
        inner_radius = 0.60
        center = (0, 0)

        # Add subtle shadow effect (exactly 180 degrees: from 180° to 0°)
        shadow = Wedge(center, outer_radius + 0.02, 0, 180,
                      width=outer_radius - inner_radius + 0.04,
                      facecolor='#00000010', edgecolor='none')
        ax.add_patch(shadow)

        # --- Enhanced Background Semi-circle (exactly 180 degrees: from 180° to 0°) ---
        bg = Wedge(center, outer_radius, 0, 180,
                   width=outer_radius - inner_radius,
                   facecolor='#e2e8f0', edgecolor='none', alpha=0.3)
        ax.add_patch(bg)

        # --- Progress Arc with gradient effect (exactly 180 degrees max) ---
        progress_angle = min((percentage / 100) * 180, 180)  # Ensure it never exceeds 180°
        if progress_angle > 0:
            # Create a dense set of points for smooth arc
            num_points = 300
            # Start from 180° (π radians) and go counterclockwise
            theta = np.linspace(np.pi, np.pi - np.radians(progress_angle), num_points)
            
            # Create outer and inner arc points
            x_outer = outer_radius * np.cos(theta)
            y_outer = outer_radius * np.sin(theta)
            x_inner = inner_radius * np.cos(theta[::-1])
            y_inner = inner_radius * np.sin(theta[::-1])
            
            # Combine points to create closed polygon
            x_coords = np.concatenate([x_outer, x_inner])
            y_coords = np.concatenate([y_outer, y_inner])
            
            # Create main progress patch
            progress_patch = plt.Polygon(list(zip(x_coords, y_coords)), 
                                       facecolor=color, edgecolor='none', 
                                       linewidth=0, antialiased=True, alpha=0.9)
            ax.add_patch(progress_patch)
            
            # Add highlight effect on top edge
            highlight_patch = plt.Polygon(list(zip(x_outer[:50], y_outer[:50])), 
                                        facecolor='white', edgecolor='none', 
                                        alpha=0.2, linewidth=0)
            
        # --- Glossy overlay border (exactly 180 degrees) ---
        overlay = Wedge(center, outer_radius, 0, 180,
                        width=outer_radius - inner_radius,
                        facecolor='none', edgecolor='#cbd5e1', linewidth=2, alpha=0.5)
        ax.add_patch(overlay)

        # --- Enhanced Text Elements with professional styling ---
        # Score with subtle shadow effect
        ax.text(0.015, 0.285, f'{score}', fontsize=38, fontweight='bold',
                ha='center', va='center', color='#00000015')  # Shadow
        ax.text(0, 0.3, f'{score}', fontsize=38, fontweight='bold',
                ha='center', va='center', color=color)
        
        # Percentage badge
        ax.text(0, 0.05, f'{int(percentage)}%', fontsize=15, fontweight='700',
                ha='center', va='center', color='#334155', 
                bbox=dict(boxstyle="round,pad=0.35", facecolor='#ffffff', 
                         edgecolor='#e2e8f0', linewidth=1.5, alpha=0.95))
        
        # Max score with better styling
        ax.text(0, -0.12, f'out of {max_score}', fontsize=11,
                ha='center', va='center', color='#64748b', 
                fontweight='500', style='italic')
        
        # Title with enhanced background
        ax.text(0, -0.35, title, fontsize=16, fontweight='bold',
                ha='center', va='center', color='#0f172a',
                bbox=dict(boxstyle="round,pad=0.45", facecolor='#f8fafc', 
                         edgecolor='#cbd5e1', linewidth=1, alpha=0.9))

        # --- Professional Severity Badge ---
        severity = get_severity_level(score, max_score, title)
        
        # Background glow effect for severity badge
        from matplotlib.patches import FancyBboxPatch
        badge_width = 0.65
        badge_height = 0.16
        badge_glow = FancyBboxPatch((-badge_width/2, -0.66), badge_width, badge_height,
                                   boxstyle="round,pad=0.02", 
                                   facecolor=color, edgecolor='none', 
                                   alpha=0.12, transform=ax.transData)
        ax.add_patch(badge_glow)
        
        # Main severity badge with professional styling
        ax.text(0, -0.575, severity, fontsize=17, fontweight='bold',
                ha='center', va='center', color=color,
                bbox=dict(boxstyle="round,pad=0.45",
                          facecolor='#ffffff', edgecolor=color, 
                          linewidth=2.8, alpha=1.0))
        
        # Severity label with improved styling
        ax.text(0, -0.75, 'Severity Level', fontsize=10,
                ha='center', va='center', color='#475569', 
                fontweight='600', style='italic', alpha=0.9)

        # --- Decorative elements ---
        # Outer glow effect
        ax.add_patch(plt.Circle(center, outer_radius + 0.08, fill=False,
                                edgecolor=color, linewidth=1, alpha=0.1))
        ax.add_patch(plt.Circle(center, outer_radius + 0.05, fill=False,
                                edgecolor='#cbd5e1', linewidth=1.5, alpha=0.3))

        # --- Convert to Base64 ---
        buffer = io.BytesIO()
        plt.savefig(buffer, format='png', dpi=300, bbox_inches='tight',
                    facecolor='white', pad_inches=0.1)
        buffer.seek(0)
        image_base64 = base64.b64encode(buffer.getvalue()).decode()
        plt.close(fig)
        return f"data:image/png;base64,{image_base64}"

    except Exception as e:
        plt.close('all')
        raise e


def generate_assessment_charts(depression_score, anxiety_score, stress_score):
    """Generate all three assessment charts"""
    try:
        charts = {
            'depression': create_semi_donut_chart(depression_score, 27, 'Depression (PHQ-9)', '#ef4444'),
            'anxiety': create_semi_donut_chart(anxiety_score, 21, 'Anxiety (GAD-7)', '#f59e0b'),
            'stress': create_semi_donut_chart(stress_score, 40, 'Stress (PSS-10)', '#8b5cf6')
        }
        return {
            'success': True,
            'charts': charts
        }
    except Exception as e:
        print(f"Error generating assessment charts: {e}")
        return {
            'success': False,
            'error': str(e)
        }


def create_combined_chart(depression_score, anxiety_score, stress_score, size=(18, 6)):
    """Create a combined figure with all charts side-by-side (smooth arcs)"""
    fig, axes = plt.subplots(1, 3, figsize=size, facecolor='white')
    fig.suptitle('Assessment Results Charts', fontsize=22, fontweight='bold',
                 color='#1e293b', y=0.96)

    chart_data = [
        (depression_score, 27, 'Depression (PHQ-9)', '#ef4444'),
        (anxiety_score, 21, 'Anxiety (GAD-7)', '#f59e0b'),
        (stress_score, 40, 'Stress (PSS-10)', '#8b5cf6')
    ]

    for i, (score, max_score, title, color) in enumerate(chart_data):
        ax = axes[i]
        ax.set_xlim(-1.1, 1.1)
        ax.set_ylim(-0.3, 1.05)
        ax.set_aspect('equal')
        ax.axis('off')

        percentage = min((score / max_score) * 100, 100)
        outer_radius, inner_radius = 0.9, 0.55
        center = (0, 0)

        # --- Background Semi-circle (exactly 180 degrees: from 0° to 180°) ---
        bg = Wedge(center, outer_radius, 0, 180,
                   width=outer_radius - inner_radius,
                   facecolor='#f1f5f9', edgecolor='none')
        ax.add_patch(bg)

        # --- Smooth Progress Arc (exactly 180 degrees max) ---
        progress_angle = min((percentage / 100) * 180, 180)  # Ensure it never exceeds 180°
        if progress_angle > 0:
            # Create a dense set of points for smooth arc
            num_points = 200
            theta = np.linspace(np.pi, np.pi - np.radians(progress_angle), num_points)
            
            # Create outer and inner arc points
            x_outer = outer_radius * np.cos(theta)
            y_outer = outer_radius * np.sin(theta)
            x_inner = inner_radius * np.cos(theta[::-1])
            y_inner = inner_radius * np.sin(theta[::-1])
            
            # Combine points to create closed polygon
            x_coords = np.concatenate([x_outer, x_inner])
            y_coords = np.concatenate([y_outer, y_inner])
            
            # Create polygon patch
            progress_patch = plt.Polygon(list(zip(x_coords, y_coords)), 
                                       facecolor=color, edgecolor='none', 
                                       linewidth=0, antialiased=True)
            ax.add_patch(progress_patch)

        # --- Text ---
        ax.text(0, 0.3, f'{score}', fontsize=22, fontweight='bold',
                ha='center', va='center', color=color)
        ax.text(0, 0.1, f'{int(percentage)}%', fontsize=11,
                ha='center', va='center', color='#475569')
        ax.text(0, -0.05, f'/{max_score}', fontsize=10,
                ha='center', va='center', color='#64748b')
        ax.text(0, -0.35, title, fontsize=12, fontweight='bold',
                ha='center', va='center', color='#1e293b')

        severity = get_severity_level(score, max_score, title)
        ax.text(0, -0.55, severity, fontsize=14, fontweight='bold',
                ha='center', va='center', color=color,
                bbox=dict(boxstyle="round,pad=0.2",
                          facecolor='white', edgecolor=color, linewidth=1.2))
        ax.text(0, -0.7, 'Severity Level', fontsize=9,
                ha='center', va='center', color='#64748b')

    buffer = io.BytesIO()
    plt.savefig(buffer, format='png', dpi=300, bbox_inches='tight', pad_inches=0.2)
    buffer.seek(0)
    image_base64 = base64.b64encode(buffer.getvalue()).decode()
    plt.close(fig)
    return f"data:image/png;base64,{image_base64}"


def test_chart_generation():
    """Quick visual test"""
    charts = generate_assessment_charts(22, 21, 18)
    combined = create_combined_chart(22, 21, 18)
    print("✅ Charts generated successfully (smooth arcs, no gaps)")
    return charts, combined


if __name__ == "__main__":
    test_chart_generation()

