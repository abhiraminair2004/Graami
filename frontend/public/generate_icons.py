import zlib
import struct
import os

def write_png(width, height, color):
    # RGB color
    r, g, b = color
    # Row prefix byte is 0 for no filter
    row = b'\x00' + struct.pack('BBB', r, g, b) * width
    img_data = row * height
    compressed = zlib.compress(img_data)
    
    # Signature
    png = b'\x89PNG\r\n\x1a\n'
    
    # IHDR
    ihdr_data = struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0)
    png += struct.pack('>I', 13) + b'IHDR' + ihdr_data + struct.pack('>I', zlib.crc32(b'IHDR' + ihdr_data))
    
    # IDAT
    png += struct.pack('>I', len(compressed)) + b'IDAT' + compressed + struct.pack('>I', zlib.crc32(b'IDAT' + compressed))
    
    # IEND
    png += struct.pack('>I', 0) + b'IEND' + struct.pack('>I', zlib.crc32(b'IEND'))
    
    return png

if __name__ == "__main__":
    public_dir = os.path.dirname(os.path.abspath(__file__))
    
    # Government blue color (#003580)
    color = (0, 53, 128)
    
    with open(os.path.join(public_dir, 'icon-192.png'), 'wb') as f:
        f.write(write_png(192, 192, color))
        print("Generated icon-192.png")

    with open(os.path.join(public_dir, 'icon-512.png'), 'wb') as f:
        f.write(write_png(512, 512, color))
        print("Generated icon-512.png")
        
    print("PWA icons generated successfully!")
