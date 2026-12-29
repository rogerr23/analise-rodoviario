def passa_da_oscilacao(antes: int, agora: int) -> bool:
    """Diz se a diferença é maior que 2 * raiz(agora + antes) (D16).

    Vale para contagem de acidentes. Não usar para mortos e feridos: um só acidente pode ter vários.
    """
    # Os dois lados ao quadrado, para comparar só inteiros.
    return (agora - antes) ** 2 > 4 * (agora + antes)
