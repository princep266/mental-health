#!/usr/bin/env python3
"""
Example usage of the semi-donut charts for mental health assessment results.
This script demonstrates how to create and customize the charts.
"""

from semi_donut_charts import create_combined_assessment_charts, save_charts_as_images
import matplotlib.pyplot as plt

def main():
    print("Mental Health Assessment - Semi-Donut Charts Example")
    print("=" * 50)
    
    # Example 1: Sample assessment results
    print("\n1. Creating charts with sample data...")
    depression_score = 9   # Mild depression
    anxiety_score = 7      # Mild anxiety  
    stress_score = 14      # Moderate stress
    
    # Create the charts
    fig1, fig2, fig3, fig_combined = create_combined_assessment_charts(
        depression_score=depression_score,
        anxiety_score=anxiety_score,
        stress_score=stress_score
    )
    
    # Display the combined chart
    plt.show()
    
    # Example 2: Different severity levels
    print("\n2. Creating charts with different severity levels...")
    
    # Severe depression, moderate anxiety, high stress
    fig1, fig2, fig3, fig_combined = create_combined_assessment_charts(
        depression_score=22,  # Severe depression
        anxiety_score=12,     # Moderate anxiety
        stress_score=32       # High stress
    )
    
    plt.show()
    
    # Example 3: Minimal symptoms
    print("\n3. Creating charts with minimal symptoms...")
    
    # Minimal symptoms across all categories
    fig1, fig2, fig3, fig_combined = create_combined_assessment_charts(
        depression_score=2,   # Minimal depression
        anxiety_score=1,      # Minimal anxiety
        stress_score=8        # Low stress
    )
    
    plt.show()
    
    # Example 4: Save charts as images
    print("\n4. Saving charts as PNG images...")
    save_charts_as_images(
        depression_score=9,
        anxiety_score=7,
        stress_score=14,
        output_dir='assessment_charts'
    )
    
    print("\nExample completed! Check the 'assessment_charts' folder for saved images.")

def create_custom_chart():
    """Example of creating a single custom chart"""
    from semi_donut_charts import create_semi_donut_chart
    
    print("\nCreating a custom single chart...")
    
    # Create a custom depression chart
    fig = create_semi_donut_chart(
        score=15,                    # Moderate depression
        max_score=27,                # PHQ-9 max score
        title='Custom Depression Assessment',
        color='#ef4444',            # Red color
        size=(6, 3)                 # Custom size
    )
    
    plt.show()

if __name__ == "__main__":
    # Run the main examples
    main()
    
    # Uncomment the line below to create a custom single chart
    # create_custom_chart()
