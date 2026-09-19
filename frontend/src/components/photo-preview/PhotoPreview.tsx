import { X } from 'lucide-react'
import { Dispatch, SetStateAction } from 'react'

type Props = {
    sourceImage: string,
    setSourceImage: Dispatch<SetStateAction<string>>
}

function PhotoPreview({ sourceImage, setSourceImage }: Props) {

    console.log(sourceImage)
    return (
        <div
            className={`w-full h-full absolute flex justify-center items-center transition ${sourceImage != "" ? "z-100 opacity-100" : "opacity-0 z-[-1]"}`}>
            <label onClick={() => setSourceImage("")} className='w-full h-full z-1 absolute bg-semi-transparent' />
            <button className='btn absolute z-3  top-5 right-5 bg-gray-300 shadow-sm' id="close-image-preview" onClick={() => setSourceImage("")}>
                <X size={20} />
            </button>
            <img src={sourceImage} alt={sourceImage} className='w-[90%] h-auto object-center object-contain border-4 border-gray-500 rounded-md relative z-2' />
        </div>
    )
}

export default PhotoPreview