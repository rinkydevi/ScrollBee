from PIL import Image, ImageDraw, ImageFont
import os

def create_icon(size, text):
    img = Image.new('RGB', (size, size), color = '#FFD700') # Gold color for 'bee'
    d = ImageDraw.Draw(img)
    
    # Try to center text roughly
    try:
        # Default font
        font = ImageFont.load_default()
    except:
        font = None
        
    d.text((size/2 - 5, size/2 - 5), text, fill=(0,0,0))
    
    img.save(f'icons/icon{size}.png')

sizes = [16, 48, 128]
for size in sizes:
    create_icon(size, "S")
print("Icons created.")
