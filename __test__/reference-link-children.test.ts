import { jsonToHTML } from '../src/json-to-html'

describe('link reference children', () => {
    it('should render the children once', () => {
        const bold = jest.fn((text: string) => `<b>${text}</b>`)
        const reference = {
            type: 'reference',
            attrs: { type: 'entry', 'display-type': 'link', href: '/a' },
            children: [{ text: 'link', bold: true }],
        }
        const entry: any = { uid: 'e', rte: { type: 'doc', children: [reference] } }

        jsonToHTML({ entry, paths: ['rte'], renderOption: { bold } })

        expect(bold).toHaveBeenCalledTimes(1)
    })
})
